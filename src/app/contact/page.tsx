"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<"general" | "feedback" | "methodology" | "demo_request">("feedback");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to submit your message. Please try again.");
      } else {
        setSuccess(data.message ?? "Your message was received by the backend.");
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setError("Network error. Your message was not sent.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />
      <main className="flex-1 container-page py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
              Contact & Feedback
            </p>
            <h1 className="text-3xl font-extrabold text-[var(--color-navy)]">
              Connect with the JEEVAN360 team
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
              Have a question about our protection gap methodology, educational guides, or a
              competition demonstration? Send us a message below. Please avoid sharing sensitive
              identification numbers or policy documents through this form.
            </p>
            <div className="surface-panel p-4 bg-white flex items-start gap-3 text-sm">
              <Mail className="w-5 h-5 text-[var(--color-teal)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[var(--color-navy)]">Scope reminder</p>
                <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                  JEEVAN360 is an independent prototype. For official SBI Life policy queries or
                  claims, please use official SBI Life customer support channels.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="surface-panel p-6 sm:p-8 bg-white space-y-5"
              noValidate
            >
              {error && (
                <div
                  role="alert"
                  className="rounded-[6px] border border-red-200 bg-[var(--color-crimson-soft)] px-4 py-3 text-sm text-[var(--color-crimson)]"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-[6px] border border-green-200 bg-[var(--color-forest-soft)] px-4 py-3 text-sm text-[var(--color-forest)] flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--color-navy)]">
                    Full name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="field-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--color-navy)]">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field-input"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-topic" className="block text-sm font-medium text-[var(--color-navy)]">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) =>
                    setTopic(e.target.value as "general" | "feedback" | "methodology" | "demo_request")
                  }
                  className="field-input"
                >
                  <option value="feedback">Product feedback</option>
                  <option value="methodology">Calculation methodology question</option>
                  <option value="demo_request">Competition demo inquiry</option>
                  <option value="general">General question</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--color-navy)]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field-input resize-y"
                  placeholder="Write your question or feedback (minimum 10 characters)"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="w-4 h-4" />
                {submitting ? "Sending..." : "Send message"}
              </button>
            </form>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
