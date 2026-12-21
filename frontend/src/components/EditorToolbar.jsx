"use client";

import { useRef, useState } from "react";
import {
  Check,
  Github,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Pencil,
  Redo2,
  Save,
  Settings,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { AVAILABLE_FONTS, useEditor } from "./EditorContext";

export default function EditorToolbar() {
  const {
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
    canUndo,
    canRedo,
    undoSteps,
    autoSave,
    setAutoSave,
    saving,
    saveFeedback,
    setSaveFeedback,
    saveNow,
    githubToken,
    updateGithubToken,
  } = useEditor();

  const [password, setPassword] = useState("");
  const [loginTarget, setLoginTarget] = useState(null); // null = choosing, then "editor" or "dashboard"
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [logoModalOpen, setLogoModalOpen] = useState(false);
  const [githubModalOpen, setGithubModalOpen] = useState(false);
  const [tokenDraft, setTokenDraft] = useState(githubToken);
  const [logoUploading, setLogoUploading] = useState(false);
  const logoFileRef = useRef(null);

  const closeLogin = () => {
    setLoginModalOpen(false);
    setLoginTarget(null);
    setPassword("");
    setAuthError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      if (loginTarget === "dashboard") await openDashboard(password);
      else await authenticateEditor(password);
      setPassword("");
      setLoginTarget(null);
    } catch (err) {
      setAuthError(err.message || "Incorrect password");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    try {
      const url = await uploadImage(file);
      updateField("theme.logoImage", url);
      updateField("theme.logoMode", "image");
    } catch (err) {
      window.alert(err.message || "Logo upload failed");
    } finally {
      setLogoUploading(false);
      if (logoFileRef.current) logoFileRef.current.value = "";
    }
  };

  return (
    <>
      {/* Password Modal triggered by Footer Edit button */}
      {loginModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 500,
            backgroundColor: "rgba(24, 14, 5, 0.65)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => closeLogin()}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 420,
              backgroundColor: "var(--bg-ivory)",
              border: "1px solid var(--border-sand)",
              padding: "32px 28px",
              position: "relative",
              boxShadow: "0 28px 64px rgba(0,0,0,0.28)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn"
              onClick={() => closeLogin()}
              aria-label="Close login modal"
              style={{ position: "absolute", top: 14, right: 14 }}
            >
              <X size={18} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--accent-gold)" }}>
              <Lock size={16} />
              <span style={{ fontSize: 11, letterSpacing: "0.2em", textTransform: "uppercase" }}>
                hiréa Studio CMS
              </span>
            </div>

            <h3 style={{ fontSize: 28, fontWeight: 500, marginTop: 10, marginBottom: 8 }}>
              {loginTarget === "editor" ? "Editor Mode" : loginTarget === "dashboard" ? "Dashboard" : "Login"}
            </h3>
            {loginTarget === null ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
                <button type="button" className="btn-espresso" onClick={() => setLoginTarget("editor")}>
                  <Pencil size={14} /> Editor Mode
                </button>
                <button type="button" className="btn-espresso" onClick={() => setLoginTarget("dashboard")}>
                  <LayoutDashboard size={14} /> Dashboard
                </button>
              </div>
            ) : (
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <input
                id="hirea-editor-unlock"
                name="hirea-editor-unlock"
                type="password"
                autoComplete="new-password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  border: "1px solid var(--border-sand)",
                  backgroundColor: "var(--bg-linen)",
                  fontSize: 14,
                  outline: "none",
                }}
              />
              {authError && <p style={{ fontSize: 12.5, color: "#9b2c2c" }}>{authError}</p>}
              <button type="submit" disabled={authLoading} className="btn-espresso" style={{ width: "100%" }}>
                {authLoading ? "Verifying..." : "Continue"}
              </button>
              <button type="button" className="btn-outline" onClick={() => { setLoginTarget(null); setAuthError(""); }}>
                Back
              </button>
            </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Visual Editor Toolbar */}
      {isEditMode && (
        <div
          style={{
            position: "fixed",
            bottom: 18,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 450,
            width: "min(980px, calc(100vw - 24px))",
            backgroundColor: "#241407",
            color: "#faf6f0",
            border: "1px solid #b5945b",
            padding: "10px 14px",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.42)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          {/* Left: Status + Undo/Redo */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 10px",
                backgroundColor: "rgba(181, 148, 91, 0.22)",
                color: "#d0b27a",
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              Edit Mode
            </span>

            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Cmd+Z)"
              style={{
                ...toolbarBtnStyle,
                opacity: canUndo ? 1 : 0.4,
              }}
            >
              <Undo2 size={14} />
              Undo {undoSteps > 0 ? `(${undoSteps})` : ""}
            </button>

            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Cmd+Shift+Z)"
              style={{
                ...toolbarBtnStyle,
                opacity: canRedo ? 1 : 0.4,
              }}
            >
              <Redo2 size={14} />
              Redo
            </button>
          </div>

          {/* Center: Font & Logo Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5 }}>
              <Type size={14} color="#d0b27a" />
              <select
                id="editor-font-family"
                name="fontFamily"
                value={siteConfig?.theme?.fontFamily || "Montserrat"}
                onChange={(e) => updateField("theme.fontFamily", e.target.value)}
                aria-label="Website Font Family"
                style={{
                  backgroundColor: "#36200d",
                  color: "#faf6f0",
                  border: "1px solid rgba(181, 148, 91, 0.55)",
                  padding: "6px 8px",
                  fontSize: 12,
                  outline: "none",
                }}
              >
                {AVAILABLE_FONTS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setLogoModalOpen(true)}
              style={toolbarBtnStyle}
            >
              <ImageIcon size={14} />
              Logo
            </button>

            <button
              type="button"
              onClick={() => {
                setTokenDraft(githubToken);
                setGithubModalOpen(true);
              }}
              style={toolbarBtnStyle}
              title="GitHub Auto-Sync Settings"
            >
              <Github size={14} />
              <Settings size={12} />
            </button>
          </div>

          {/* Right: Auto-Save + Save + Exit */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontSize: 11,
                color: "#d0b27a",
                cursor: "pointer",
              }}
            >
              <input
                id="editor-auto-sync"
                name="autoSync"
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
              />
              Auto-sync
            </label>

            <button
              type="button"
              onClick={saveNow}
              disabled={saving}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                backgroundColor: "#b5945b",
                color: "#fff",
                border: "none",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              <Save size={13} />
              {saving ? "Syncing..." : "Save & Push"}
            </button>

            <a href="/admin" style={toolbarBtnStyle}>
              <LayoutDashboard size={13} />
              Dashboard
            </a>

            <button type="button" onClick={exitEditMode} style={toolbarBtnStyle}>
              <LogOut size={13} />
              Exit
            </button>
          </div>

          {/* Live Feedback Toast inside Bar */}
          {saveFeedback && (
            <div
              style={{
                width: "100%",
                paddingTop: 6,
                borderTop: "1px solid rgba(181, 148, 91, 0.25)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 11.5,
                color:
                  saveFeedback.type === "error"
                    ? "#f8b4b4"
                    : saveFeedback.type === "success"
                    ? "#a7f3d0"
                    : "#f2e5d0",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Check size={13} />
                {saveFeedback.message}
              </span>
              <button
                type="button"
                onClick={() => setSaveFeedback(null)}
                style={{ background: "transparent", border: "none", color: "inherit" }}
              >
                <X size={13} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Logo Editor Modal */}
      {logoModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 500,
            backgroundColor: "rgba(24, 14, 5, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setLogoModalOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 460,
              backgroundColor: "var(--bg-ivory)",
              border: "1px solid var(--border-sand)",
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ fontSize: 22, fontWeight: 500 }}>Edit Brand Logo</h3>
              <button type="button" className="icon-btn" onClick={() => setLogoModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
              <button
                type="button"
                className={`btn-outline ${siteConfig?.theme?.logoMode !== "image" ? "is-active" : ""}`}
                onClick={() => updateField("theme.logoMode", "text")}
              >
                Text Logo
              </button>
              <button
                type="button"
                className={`btn-outline ${siteConfig?.theme?.logoMode === "image" ? "is-active" : ""}`}
                onClick={() => updateField("theme.logoMode", "image")}
              >
                Image Logo
              </button>
            </div>

            {siteConfig?.theme?.logoMode === "image" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <label
                htmlFor="logo-upload-input"
                className="btn-espresso"
                style={{
                  position: "relative",
                  cursor: logoUploading ? "wait" : "pointer",
                  opacity: logoUploading ? 0.7 : 1,
                }}
              >
                <Upload size={14} />
                {logoUploading ? "Uploading Logo..." : "Upload Logo Image"}
                <input
                  ref={logoFileRef}
                  id="logo-upload-input"
                  name="logoUpload"
                  type="file"
                  accept="image/*"
                  disabled={logoUploading}
                  onChange={handleLogoUpload}
                  style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    opacity: 0,
                    overflow: "hidden",
                    pointerEvents: "none",
                  }}
                />
              </label>
                <input
                  type="text"
                  value={siteConfig?.theme?.logoImage || ""}
                  onChange={(e) => updateField("theme.logoImage", e.target.value)}
                  placeholder="Or paste logo image URL..."
                  style={{
                    padding: "10px 12px",
                    border: "1px solid var(--border-sand)",
                    backgroundColor: "var(--bg-linen)",
                    fontSize: 13,
                  }}
                />
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--text-muted)" }}>
                    BRAND TITLE
                  </label>
                  <input
                    type="text"
                    value={siteConfig?.brand || ""}
                    onChange={(e) => updateField("brand", e.target.value)}
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "10px 12px",
                      border: "1px solid var(--border-sand)",
                      backgroundColor: "var(--bg-linen)",
                      fontSize: 14,
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: "0.14em", color: "var(--text-muted)" }}>
                    SUBTITLE
                  </label>
                  <input
                    type="text"
                    value={siteConfig?.tagline || ""}
                    onChange={(e) => updateField("tagline", e.target.value)}
                    style={{
                      width: "100%",
                      marginTop: 6,
                      padding: "10px 12px",
                      border: "1px solid var(--border-sand)",
                      backgroundColor: "var(--bg-linen)",
                      fontSize: 14,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GitHub Sync Settings Modal */}
      {githubModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 500,
            backgroundColor: "rgba(24, 14, 5, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setGithubModalOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 460,
              backgroundColor: "var(--bg-ivory)",
              border: "1px solid var(--border-sand)",
              padding: 28,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ fontSize: 22, fontWeight: 500 }}>GitHub Auto-Push Settings</h3>
              <button type="button" className="icon-btn" onClick={() => setGithubModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65, marginBottom: 14 }}>
              Changes automatically commit to git locally. To push live directly to{" "}
              <strong>hireaworld-web/hirea-world-website</strong> from anywhere, paste a GitHub
              Personal Access Token (repo scope):
            </p>
            <input
              type="password"
              value={tokenDraft}
              onChange={(e) => setTokenDraft(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid var(--border-sand)",
                backgroundColor: "var(--bg-linen)",
                fontSize: 13,
                marginBottom: 16,
              }}
            />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  updateGithubToken("");
                  setTokenDraft("");
                  setGithubModalOpen(false);
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="btn-espresso"
                onClick={() => {
                  updateGithubToken(tokenDraft);
                  setGithubModalOpen(false);
                }}
              >
                Save Token
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const toolbarBtnStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  padding: "6px 10px",
  backgroundColor: "rgba(250, 246, 240, 0.1)",
  color: "#faf6f0",
  border: "1px solid rgba(250, 246, 240, 0.2)",
  fontSize: 11.5,
  cursor: "pointer",
};

