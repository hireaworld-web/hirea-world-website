"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

// Chrome can offer the install before React is ready, so the event is caught as soon as this file loads.
let installEvent = null;
let notify = () => {};
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event;
    notify();
  });
}

const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

export default function InstallApp() {
  const [state, setState] = useState("hidden"); // hidden | ready | ios | manual | done

  useEffect(() => {
    if (isInstalled()) return undefined;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const update = () => setState(installEvent ? "ready" : ios ? "ios" : "manual");
    const onInstalled = () => setState("done");
    notify = update;
    update();
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      notify = () => {};
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    const event = installEvent;
    installEvent = null; // the browser allows each prompt only once
    event.prompt();
    const { outcome } = await event.userChoice;
    setState(outcome === "accepted" ? "done" : "manual");
  };

  if (state === "hidden") return null;
  return (
    <div className="adm-card adm-install">
      <strong>hiréa Dashboard app</strong>
      {state === "ready" && <button type="button" className="adm-primary" onClick={install}><Download size={16} /> Install app</button>}
      {state === "ios" && <p>In Safari, tap the Share button, then “Add to Home Screen”.</p>}
      {state === "manual" && <p>Open the browser menu (⋮), then tap “Install app” or “Add to Home screen”.</p>}
      {state === "done" && <p>Installed. Open it from your home screen.</p>}
    </div>
  );
}
