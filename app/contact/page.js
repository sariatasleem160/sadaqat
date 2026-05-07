"use client";

import { useState } from "react";
import {
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const SUBJECTS = [
  { value: "general", label: "General" },
  { value: "support", label: "Support" },
  { value: "billing", label: "Billing" },
  { value: "bug",     label: "Bug report" },
  { value: "feature", label: "Feature idea" },
];

const INFO = [
  { Icon: Mail,   title: "Email",         lines: ["support@sadaqat.app", "Reply within 24 hours"] },
  { Icon: MapPin, title: "Based in",      lines: ["Karachi, Pakistan",  "Serving users worldwide"] },
  { Icon: Clock,  title: "Support hours", lines: ["Mon — Sat",          "10:00 — 20:00 PKT"] },
];

export default function ContactPage() {
  const [form, setForm]       = useState({ name: "", email: "", subject: "general", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in name, email and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("That email doesn't look right.");
      return;
    }
    if (form.message.trim().length < 20) {
      setError("Tell us a little more — at least 20 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setSuccess(true);
      else {
        const d = await res.json();
        setError(d.error || "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="container-page pt-20 pb-14 md:pt-28 md:pb-16">
        <div className="max-w-2xl">
          <p className="eyebrow fade-up">Contact</p>
          <h1
            className="fade-up-1 mt-5 font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            We&rsquo;d love
            <br />
            <span className="italic text-muted-fg">to hear from you.</span>
          </h1>
          <p className="fade-up-2 mt-5 text-lg leading-relaxed text-muted-fg">
            Question, idea, bug report — anything. A real human reads every
            message and gets back within a day.
          </p>
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Form */}
          <div className="lg:col-span-7">
            {success ? (
              <div className="card card-padded text-center py-16">
                <CheckCircle2
                  className="mx-auto h-10 w-10"
                  style={{ color: "var(--success)" }}
                />
                <h2
                  className="mt-5 font-serif text-3xl leading-tight tracking-tight"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Message received.
                </h2>
                <p className="mt-3 text-muted-fg max-w-sm mx-auto">
                  Thanks — we&rsquo;ll get back to you within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(false);
                    setForm({ name: "", email: "", subject: "general", message: "" });
                  }}
                  className="btn btn-secondary btn-sm mt-8"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="card card-padded space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="label">Full name</label>
                    <input
                      id="name"
                      type="text"
                      placeholder="Your name"
                      value={form.name}
                      onChange={set("name")}
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="label">Email</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="you@email.com"
                      value={form.email}
                      onChange={set("email")}
                      className="field"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Subject</label>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, subject: s.value }))}
                        className={`btn btn-sm ${
                          form.subject === s.value ? "btn-primary" : "btn-secondary"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="label">Message</label>
                  <textarea
                    id="message"
                    rows={6}
                    placeholder="What's on your mind?"
                    value={form.message}
                    maxLength={2000}
                    onChange={set("message")}
                    className="field"
                  />
                  <p className="mt-1.5 text-xs text-subtle-fg text-right tabular-nums">
                    {form.message.length} / 2000
                  </p>
                </div>

                {error && (
                  <div
                    className="flex items-start gap-3 rounded-md p-3"
                    style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
                  >
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-lg w-full justify-center"
                >
                  {loading ? "Sending…" : "Send message"}
                </button>
              </form>
            )}
          </div>

          {/* Aside */}
          <aside className="lg:col-span-5 space-y-4">
            {INFO.map(({ Icon, title, lines }) => (
              <div key={title} className="card card-padded">
                <div className="flex items-start gap-4">
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
                    style={{ background: "var(--surface-2)" }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-base-fg">{title}</p>
                    {lines.map((l) => (
                      <p key={l} className="text-sm text-muted-fg leading-relaxed">
                        {l}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <div className="card card-padded">
              <p className="text-xs font-semibold uppercase tracking-wider text-subtle-fg">
                Already a user?
              </p>
              <p className="mt-3 text-sm text-muted-fg leading-relaxed">
                For quick ratings or a small bug, the{" "}
                <a href="/feedback" className="underline decoration-default text-base-fg">
                  Feedback
                </a>{" "}
                tab in your dashboard goes straight to our team.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
