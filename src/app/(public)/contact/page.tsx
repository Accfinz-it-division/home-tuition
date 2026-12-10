"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] px-6 py-16">
      <div className="mx-auto max-w-5xl grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="text-4xl font-extrabold">Contact Support</h1>
          <p className="text-[var(--text-muted)]">
            Need help with student registration, parent NIC linking, teacher verification, or PayHere payments? Reach out to our Colombo support team.
          </p>

          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <Mail className="h-5 w-5 text-[var(--accent-primary)]" />
              <span>support@hometuition.lk</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <Phone className="h-5 w-5 text-[var(--accent-primary)]" />
              <span>+94 11 234 5678 (8:00 AM – 8:00 PM)</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <MapPin className="h-5 w-5 text-[var(--accent-primary)]" />
              <span>Colombo 03, Sri Lanka</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[var(--accent-primary)]" />
              <h2 className="text-2xl font-bold">Message Received!</h2>
              <p className="text-sm text-[var(--text-muted)]">
                Thank you, {name}. Our support team will reply to {email} shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="text-2xl font-bold">Send Us a Message</h2>
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">How can we help?</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-3 font-bold text-[var(--accent-contrast)]"
              >
                <Send className="h-4 w-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}