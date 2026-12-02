"use client";

import { MessageCircle, Send } from "lucide-react";

export function SocialButtons() {
  const whatsappNumber = "94770000000"; // Change to your WhatsApp number
  const telegramUsername = "HomeTuitionLK"; // Change to your Telegram username

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {/* WhatsApp Button */}
      <a
        href={`https://wa.me/${whatsappNumber}?text=Hi%20Home%20Tuition!%20I%20have%20a%20question.`}
        target="_blank"
        rel="noopener noreferrer"
        className="group w-14 h-14 bg-[#25D366] hover:bg-[#20BD5A] rounded-full flex items-center justify-center shadow-xl shadow-green-500/30 transition-all hover:scale-110"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={26} className="text-white" />
      </a>

      {/* Telegram Button */}
      <a
        href={`https://t.me/${telegramUsername}`}
        target="_blank"
        rel="noopener noreferrer"
        className="group w-14 h-14 bg-[#0088CC] hover:bg-[#006FA8] rounded-full flex items-center justify-center shadow-xl shadow-blue-500/30 transition-all hover:scale-110"
        aria-label="Chat on Telegram"
      >
        <Send size={24} className="text-white" />
      </a>
    </div>
  );
}