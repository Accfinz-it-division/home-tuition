"use client";

import { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  Clock,
  CheckCircle,
} from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-white dark:bg-navy-900">
      {/* ============================================
          HERO SECTION
          ============================================ */}
      <section className="bg-gradient-to-br from-[#0A1F37] via-[#12345B] to-[#0A1F37] py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-teal rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-teal/20 border border-teal/40 rounded-full px-4 py-1.5 mb-6">
            <MessageCircle size={14} className="text-teal" />
            <span className="text-sm font-semibold text-teal">
              We're Here to Help
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Get in <span className="text-gold">Touch</span>
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto">
            Have a question about a course, enrollment, or payment? Reach out to
            us — we respond within 24 hours.
          </p>
        </div>
      </section>

      {/* ============================================
          CONTACT SECTION
          ============================================ */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact Info (Left) */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-2xl font-bold text-navy dark:text-white mb-6">
              Contact Information
            </h2>

            {[
              {
                icon: Mail,
                title: "Email Us",
                value: "info@hometuition.lk",
                sub: "support@hometuition.lk",
              },
              {
                icon: Phone,
                title: "Call Us",
                value: "+94 7X XXX XXXX",
                sub: "Mon-Sat, 9AM-6PM",
              },
              {
                icon: MapPin,
                title: "Visit Us",
                value: "Colombo, Sri Lanka",
                sub: "By appointment only",
              },
              {
                icon: Clock,
                title: "Working Hours",
                value: "Mon - Sat",
                sub: "9:00 AM - 6:00 PM",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="p-5 rounded-2xl bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 hover:border-teal transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-teal/10 flex items-center justify-center group-hover:bg-teal transition-colors flex-shrink-0">
                      <Icon
                        size={20}
                        className="text-teal group-hover:text-white transition-colors"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                        {item.title}
                      </p>
                      <p className="font-semibold text-navy dark:text-white">
                        {item.value}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {item.sub}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Social Buttons */}
            <div className="flex gap-3 pt-2">
              <a
                href="https://wa.me/94770000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-lg font-semibold hover:bg-[#20BD5A] transition"
              >
                <MessageCircle size={18} /> WhatsApp
              </a>
              <a
                href="https://t.me/HomeTuitionLK"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-[#0088CC] text-white py-3 rounded-lg font-semibold hover:bg-[#006FA8] transition"
              >
                <Sparkles size={18} /> Telegram
              </a>
            </div>
          </div>

          {/* Contact Form (Right) */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-navy-800 rounded-2xl border border-gray-200 dark:border-navy-700 p-8">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teal/10 flex items-center justify-center">
                    <CheckCircle size={32} className="text-teal" />
                  </div>
                  <h3 className="text-2xl font-bold text-navy dark:text-white mb-2">
                    Message Sent!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    Thank you for reaching out. We'll get back to you within 24
                    hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-teal font-semibold hover:underline"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-navy dark:text-white mb-2">
                    Send Us a Message
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                    Fill out the form below and we'll get back to you as soon as
                    possible.
                  </p>

                  <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="John Doe"
                          className="w-full p-3 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-navy dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="you@example.com"
                          className="w-full p-3 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-navy dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Phone
                        </label>
                        <input
                          type="tel"
                          placeholder="07X XXX XXXX"
                          className="w-full p-3 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-navy dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                          Subject *
                        </label>
                        <select
                          required
                          className="w-full p-3 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-navy dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                        >
                          <option value="">Choose a topic</option>
                          <option value="enrollment">Course Enrollment</option>
                          <option value="payment">Payment Issue</option>
                          <option value="technical">Technical Support</option>
                          <option value="teacher">Want to Teach</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Tell us how we can help you..."
                        className="w-full p-3 rounded-lg border border-gray-300 dark:border-navy-600 bg-white dark:bg-[#0A1F37] text-navy dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-teal text-white py-3 rounded-lg font-semibold hover:bg-teal-600 disabled:opacity-60 transition"
                    >
                      {loading ? (
                        "Sending..."
                      ) : (
                        <>
                          <Send size={18} /> Send Message
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}