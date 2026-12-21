"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { saveEditorConfig, unlockEditor, uploadEditorImage } from "@/lib/api";

export const AVAILABLE_FONTS = [
  { label: "Montserrat", value: "Montserrat", stack: '"Montserrat", -apple-system, BlinkMacSystemFont, sans-serif' },
  { label: "Cormorant Garamond", value: "Cormorant Garamond", stack: '"Cormorant Garamond", Georgia, serif' },
  { label: "Playfair Display", value: "Playfair Display", stack: '"Playfair Display", Georgia, serif' },
  { label: "Plus Jakarta Sans", value: "Plus Jakarta Sans", stack: '"Plus Jakarta Sans", -apple-system, sans-serif' },
  { label: "Lora", value: "Lora", stack: '"Lora", Georgia, serif' },
  { label: "Inter", value: "Inter", stack: '"Inter", -apple-system, sans-serif' },
  { label: "DM Sans", value: "DM Sans", stack: '"DM Sans", -apple-system, sans-serif' },
];

export function getValueAtPath(obj, path) {
  if (!obj || !path) return undefined;
  return path.split(".").reduce((acc, key) => (acc != null ? acc[key] : undefined), obj);
}

export function setValueAtPath(obj, path, value) {
  const clone = structuredClone(obj);
  const keys = path.split(".");
  let cursor = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cursor[k] == null || typeof cursor[k] !== "object") {
      cursor[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    }
    cursor = cursor[k];
  }
  cursor[keys[keys.length - 1]] = value;
  return clone;
}

const EditorContext = createContext(null);

export function EditorProvider({ initialConfig, children }) {
  const [siteConfig, setSiteConfig] = useState(initialConfig);
  const [history, setHistory] = useState([initialConfig]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [isEditMode, setIsEditMode] = useState(false);
  const [editorPassword, setEditorPassword] = useState("");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [autoSave, setAutoSave] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(null);
  const [githubToken, setGithubToken] = useState("");

  const autoSaveTimerRef = useRef(null);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("hirea_github_token");
      if (savedToken) setGithubToken(savedToken);
      const savedPass = sessionStorage.getItem("hirea_editor_pass");
      const savedActive = sessionStorage.getItem("hirea_editor_active");
      if (savedPass && savedActive === "true") {
        setEditorPassword(savedPass);
        setIsEditMode(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Apply chosen font dynamically across entire website
  const activeFont = siteConfig?.theme?.fontFamily || "Montserrat";
  useEffect(() => {
    const fontMeta =
      AVAILABLE_FONTS.find((f) => f.value === activeFont) || AVAILABLE_FONTS[0];

    const root = document.documentElement;
    root.style.setProperty("--font-serif", fontMeta.stack);
    root.style.setProperty("--font-sans", fontMeta.stack);
    root.style.setProperty("--font-mono", fontMeta.stack);

    const familyParam = fontMeta.value.replace(/\s+/g, "+");
    const href = `https://fonts.googleapis.com/css2?family=${familyParam}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500&display=swap`;
    let link = document.getElementById("hirea-dynamic-font");
    if (!link) {
      link = document.createElement("link");
      link.id = "hirea-dynamic-font";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== href) {
      link.setAttribute("href", href);
    }
  }, [activeFont]);

  const persistConfig = useCallback(
    async (configToSave) => {
      if (!editorPassword) return;
      setSaving(true);
      try {
        const res = await saveEditorConfig({
          password: editorPassword,
          config: configToSave,
          githubToken,
        });
        setSaveFeedback({
          type: res.githubPushed ? "success" : "info",
          message: res.githubMessage || "Changes saved.",
        });
      } catch (err) {
        setSaveFeedback({
          type: "error",
          message: err.message || "Could not save changes.",
        });
      } finally {
        setSaving(false);
      }
    },
    [editorPassword, githubToken]
  );

  const scheduleAutoSave = useCallback(
    (nextConfig) => {
      if (!autoSave || !isEditMode) return;
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(() => {
        persistConfig(nextConfig);
      }, 900);
    },
    [autoSave, isEditMode, persistConfig]
  );

  const commitSnapshot = useCallback(
    (nextConfig) => {
      setSiteConfig(nextConfig);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, nextConfig].slice(-40);
        setHistoryIndex(updated.length - 1);
        return updated;
      });
      scheduleAutoSave(nextConfig);
    },
    [historyIndex, scheduleAutoSave]
  );

  const updateField = useCallback(
    (path, value) => {
      const current = getValueAtPath(siteConfig, path);
      if (current === value) return;
      const next = setValueAtPath(siteConfig, path, value);
      commitSnapshot(next);
    },
    [siteConfig, commitSnapshot]
  );

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    const restored = history[nextIdx];
    setHistoryIndex(nextIdx);
    setSiteConfig(restored);
    scheduleAutoSave(restored);
  }, [history, historyIndex, scheduleAutoSave]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    const restored = history[nextIdx];
    setHistoryIndex(nextIdx);
    setSiteConfig(restored);
    scheduleAutoSave(restored);
  }, [history, historyIndex, scheduleAutoSave]);

  // Keyboard Undo / Redo shortcuts in Edit Mode
  useEffect(() => {
    if (!isEditMode) return;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditMode, undo, redo]);

  const authenticateEditor = async (password) => {
    await unlockEditor(password);
    setEditorPassword(password);
    setIsEditMode(true);
    setLoginModalOpen(false);
    try {
      sessionStorage.setItem("hirea_editor_pass", password);
      sessionStorage.setItem("hirea_editor_active", "true");
    } catch {
      // ignore
    }
  };

  // Same password as Edit Mode; opens the business dashboard instead.
  const openDashboard = async (password) => {
    await unlockEditor(password);
    try {
      sessionStorage.setItem("hirea_editor_pass", password);
    } catch {
      // ignore: the dashboard then asks for the password itself
    }
    window.location.assign("/admin");
  };

  const exitEditMode = () => {
    setIsEditMode(false);
    try {
      sessionStorage.removeItem("hirea_editor_active");
    } catch {
      // ignore
    }
  };

  const uploadImage = async (file) => {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });
    const res = await uploadEditorImage({
      password: editorPassword,
      filename: file.name,
      dataUrl,
      githubToken,
    });
    return res.url;
  };

  const updateGithubToken = (token) => {
    setGithubToken(token);
    try {
      if (token.trim()) localStorage.setItem("hirea_github_token", token.trim());
      else localStorage.removeItem("hirea_github_token");
    } catch {
      // ignore
    }
  };

  return (
    <EditorContext.Provider
      value={{
        siteConfig,
        isEditMode,
        loginModalOpen,
        setLoginModalOpen,
        authenticateEditor,
        openDashboard,
        exitEditMode,
        updateField,
        uploadImage,
        undo,
        redo,
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
        undoSteps: historyIndex,
        autoSave,
        setAutoSave,
        saving,
        saveFeedback,
        setSaveFeedback,
        saveNow: () => persistConfig(siteConfig),
        githubToken,
        updateGithubToken,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error("useEditor must be used inside EditorProvider");
  return ctx;
}

