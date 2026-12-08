"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface FormState {
  name: string;
  companyName: string;
  email: string;
  message: string;
  website: string; // honeypot
}

export function ContactDemoForm() {
  const [form, setForm] = useState<FormState>({
    name: "",
    companyName: "",
    email: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [serverMessage, setServerMessage] = useState("");

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) {
      next.name = "Name is required";
    }
    if (!form.companyName.trim()) {
      next.companyName = "Company name is required";
    }
    if (!form.email.trim()) {
      next.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address";
    }
    if (!form.message.trim()) {
      next.message = "Message is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website) {
      return;
    }
    if (!validate()) {
      return;
    }

    setStatus("submitting");
    setServerMessage("");

    try {
      const res = await fetch("/api/contact-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          companyName: form.companyName.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error || data?.message || "Failed to send inquiry.",
        );
      }
      setStatus("success");
      setServerMessage(
        data?.message ||
          "Your inquiry has been sent successfully. Our team will follow up shortly.",
      );
      setForm({ name: "", companyName: "", email: "", message: "", website: "" });
    } catch (err) {
      setStatus("error");
      setServerMessage(
        err instanceof Error
          ? err.message
          : "Unable to send your inquiry right now. Please try again later.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="wf-plate space-y-5 p-6 sm:p-8">
      {/* Honeypot field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium"
            style={{ color: "var(--color-ink)" }}>
            Full name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Alex Rivera"
            aria-invalid={Boolean(errors.name)}
            className="wf-input"
          />
          {errors.name && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-company"
            className="mb-1.5 block text-sm font-medium"
            style={{ color: "var(--color-ink)" }}>
            Company name
          </label>
          <input
            id="contact-company"
            name="companyName"
            type="text"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Northwind Software"
            aria-invalid={Boolean(errors.companyName)}
            className="wf-input"
          />
          {errors.companyName && (
            <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
              {errors.companyName}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="mb-1.5 block text-sm font-medium"
          style={{ color: "var(--color-ink)" }}>
          Work email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="alex@company.com"
          aria-invalid={Boolean(errors.email)}
          className="wf-input"
        />
        {errors.email && (
          <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium"
          style={{ color: "var(--color-ink)" }}>
          Outbound requirements
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Team size, email and LinkedIn volume, or CRM integration requirements."
          aria-invalid={Boolean(errors.message)}
          className="wf-input"
          style={{ minHeight: "120px" }}
        />
        {errors.message && (
          <p className="mt-1 text-xs" style={{ color: "var(--color-error)" }}>
            {errors.message}
          </p>
        )}
      </div>

      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3.5 text-sm"
          style={{
            border: "var(--rule-bar) solid var(--color-accent)",
            backgroundColor: "var(--color-paper-2)",
            color: "var(--color-ink)",
          }}>
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0"
            style={{ color: "var(--color-accent)" }}
          />
          <span>{serverMessage}</span>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 text-sm"
          style={{
            border: "var(--rule-bar) solid var(--color-error)",
            backgroundColor: "var(--color-paper-2)",
            color: "var(--color-error)",
          }}>
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="wf-btn wf-btn--primary w-full">
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending inquiry…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Request demo
          </>
        )}
      </button>
    </form>
  );
}
