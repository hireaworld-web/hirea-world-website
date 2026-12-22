"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "./AppContext";
import { ArrowLeft, CheckCircle2, MessageCircle, X } from "lucide-react";
import { useEditor } from "./EditorContext";
import EditableText from "./EditableText";
import { DEFAULT_CONTACT_WIDGET } from "@/lib/fallbackData";


const gold = "#b5945b";

export default function ContactWidget() {
  const { siteConfig, isEditMode } = useEditor();
  const cfg = {
    ...DEFAULT_CONTACT_WIDGET,
    ...(siteConfig?.contactWidget || {}),
  };
  const questions = Array.isArray(cfg.questions) && cfg.questions.length ? cfg.questions : DEFAULT_CONTACT_WIDGET.questions;
  const hasConfig = Array.isArray(siteConfig?.contactWidget?.questions);

  // Shared, so the Contact links in the menu and footer open this same popup.
  const { contactOpen: open, setContactOpen: setOpen } = useApp();
  const [step, setStep] = useState(0); // 0..questions.length-1 = questions, questions.length = details, +1 = done
  const [answers, setAnswers] = useState([]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const reset = () => {
    setStep(0);
    setAnswers([]);
    setName("");
    setContact("");
    setError("");
  };

  const close = () => {
    if (step > questions.length) reset();
    setOpen(false);
  };
  const toggle = () => (open ? close() : setOpen(true));

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const choose = (option) => {
    const next = [...answers];
    next[step] = option;
    setAnswers(next);
    setStep(step + 1);
  };

  const reachBy = answers[questions.length - 1] || "";
  const wantsEmail = /mail/i.test(reachBy);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (wantsEmail ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim()) : contact.replace(/\D/g, "").length < 7) {
      return setError(wantsEmail ? "Please enter a valid email." : "Please enter a valid contact number.");
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/quick-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          contact: contact.trim(),
          answers: questions.map((q, i) => ({ question: q.question, answer: answers[i] || "" })),
          page: typeof window !== "undefined" ? window.location.pathname : "",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not send. Please try again.");
      setStep(questions.length + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const text = (path, value, props = {}) =>
    isEditMode && hasConfig ? <EditableText path={path} {...props} /> : <span className={props.className} style={props.as === "p" ? { display: "block", ...props.style } : props.style}>{value}</span>;

  const bottom = isEditMode ? 96 : 22;
  const total = questions.length;
  const onQuestion = step < total;

  return (
    <div style={{ position: "fixed", right: 22, bottom, zIndex: 445 }} data-cursor-theme="light">
      {/* Centered on the screen, in <body> so no parent element can affect its position */}
      {open && createPortal(
        <div
          onClick={close}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 470,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            backgroundColor: "rgba(36, 20, 7, 0.55)",
            backdropFilter: "blur(6px)",
          }}
          data-cursor-theme="light"
        >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={cfg.title}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "relative",
            width: "min(400px, 100%)",
            maxHeight: "calc(100vh - 32px)",
            overflowY: "auto",
            backgroundColor: "var(--bg-ivory)",
            border: "1px solid var(--border-sand)",
            boxShadow: "0 24px 60px rgba(36, 20, 7, 0.28)",
            color: "var(--text-primary)",
            animation: "hireaPopIn 0.22s ease-out",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "14px 16px",
              backgroundColor: "var(--bg-espresso-deep)",
              color: "#faf6f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {step > 0 && step <= total && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  aria-label="Back"
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex" }}
                >
                  <ArrowLeft size={16} />
                </button>
              )}
              {text("contactWidget.title", cfg.title, { as: "span", style: { fontSize: 15, fontWeight: 500 } })}
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex" }}
            >
              <X size={17} />
            </button>
          </div>

          {/* Progress */}
          {step <= total && (
            <div style={{ display: "flex", gap: 4, padding: "12px 16px 0" }}>
              {Array.from({ length: total + 1 }).map((_, i) => (
                <div
                  key={i}
                  style={{ flex: 1, height: 3, backgroundColor: i <= step ? gold : "var(--border-sand)", transition: "background-color 0.2s" }}
                />
              ))}
            </div>
          )}

          <div style={{ padding: "16px 16px 18px" }}>
            {onQuestion && (
              <>
                {step === 0 &&
                  text("contactWidget.intro", cfg.intro, {
                    as: "p",
                    style: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 14 },
                  })}
                <p style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>
                  QUESTION {step + 1} OF {total + 2}
                </p>
                {text(`contactWidget.questions.${step}.question`, questions[step].question, {
                  as: "p",
                  style: { fontSize: 17, fontWeight: 500, marginBottom: 14, lineHeight: 1.35 },
                })}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {questions[step].options.map((opt, i) =>
                    isEditMode ? (
                      <div key={i} style={optionStyle(false)}>
                        {text(`contactWidget.questions.${step}.options.${i}`, opt, { as: "span" })}
                      </div>
                    ) : (
                      <button key={i} type="button" onClick={() => choose(opt)} style={optionStyle(answers[step] === opt)}>
                        {opt}
                      </button>
                    )
                  )}
                </div>
                {isEditMode && (
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 12 }}>
                    <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} style={linkBtn}>
                      ← Previous question
                    </button>
                    <button type="button" disabled={step === total - 1} onClick={() => setStep(step + 1)} style={linkBtn}>
                      Next question →
                    </button>
                  </div>
                )}
              </>
            )}

            {step === total && !isEditMode && (
              <form onSubmit={submit}>
                <p style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "var(--text-muted)", marginBottom: 6 }}>
                  QUESTIONS {total + 1} &amp; {total + 2} OF {total + 2}
                </p>
                <p style={{ fontSize: 17, fontWeight: 500, marginBottom: 14 }}>
                  Name &amp; {wantsEmail ? "Email" : "Contact Number"}
                </p>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Name"
                  aria-label="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type={wantsEmail ? "email" : "tel"}
                  autoComplete={wantsEmail ? "email" : "tel"}
                  placeholder={wantsEmail ? "Email" : "Contact Number"}
                  aria-label={wantsEmail ? "Email" : "Contact Number"}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  style={inputStyle}
                />
                <div style={{ fontSize: 12, color: "var(--text-muted)", margin: "4px 0 14px", lineHeight: 1.6 }}>
                  {answers.map((a, i) => (
                    <span key={i}>
                      {i > 0 && " · "}
                      {a}
                    </span>
                  ))}
                </div>
                {error && <p style={{ color: "#9b2c2c", fontSize: 12, marginBottom: 10 }}>{error}</p>}
                <button type="submit" className="btn-espresso" style={{ width: "100%" }} disabled={submitting}>
                  {submitting ? "Sending..." : "Submit"}
                </button>
              </form>
            )}

            {step > total && (
              <div style={{ textAlign: "center", paddingBlock: 12 }}>
                <CheckCircle2 size={34} color={gold} style={{ marginBottom: 10 }} />
                {text("contactWidget.thankYou", cfg.thankYou, { as: "p", multiline: true, style: { fontSize: 14, lineHeight: 1.6 } })}
                <button type="button" className="btn-outline" style={{ marginTop: 16 }} onClick={close}>
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
        </div>,
        document.body
      )}

      <button
        type="button"
        className={isEditMode ? undefined : "contact-fab"}
        aria-label={cfg.buttonLabel}
        onClick={toggle}
        aria-expanded={open}
        data-cursor-magnetic
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "13px 20px",
          backgroundColor: "var(--bg-espresso)",
          color: "#faf6f0",
          border: `1px solid ${gold}`,
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          cursor: "pointer",
          boxShadow: "0 12px 30px rgba(36, 20, 7, 0.35)",
        }}
      >
        {open ? <X size={16} /> : <MessageCircle size={16} />}
        {isEditMode && hasConfig ? (
          <EditableText path="contactWidget.buttonLabel" as="span" />
        ) : (
          <span className="contact-fab-label">{cfg.buttonLabel}</span>
        )}
      </button>

      <style>{`@keyframes hireaPopIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }`}</style>
    </div>
  );
}

const optionStyle = (active) => ({
  width: "100%",
  textAlign: "left",
  padding: "11px 14px",
  fontSize: 13.5,
  border: `1px solid ${active ? gold : "var(--border-sand)"}`,
  backgroundColor: active ? "rgba(181, 148, 91, 0.12)" : "var(--bg-linen)",
  color: "var(--text-primary)",
  cursor: "pointer",
  transition: "border-color 0.15s, background-color 0.15s",
});

const inputStyle = {
  width: "100%",
  padding: "11px 12px",
  marginBottom: 10,
  fontSize: 14,
  border: "1px solid var(--border-sand)",
  backgroundColor: "var(--bg-linen)",
  outline: "none",
};

const linkBtn = {
  background: "none",
  border: "none",
  color: "var(--text-secondary)",
  cursor: "pointer",
  padding: 0,
};
