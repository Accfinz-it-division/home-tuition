"use client";

import { useState, useEffect } from "react";
import {
  Building2,
  Smartphone,
  CreditCard,
  Upload,
  CheckCircle2,
  X,
  Lock,
  Loader2,
} from "lucide-react";

export type PaymentMethodType = "BANK_DEPOSIT" | "ONLINE_PAYMENT" | "CARD_PAYMENT";

export type PayMethodSubmission = {
  method: PaymentMethodType;
  referenceNo?: string;
  proofImage?: string | null;
  proofFileName?: string | null;
  cardLast4?: string;
  cardHolder?: string;
};

type PayMethodModalProps = {
  isOpen: boolean;
  courseTitle: string;
  courseFee: number;
  month: string;
  onClose: () => void;
  onSubmitPayment: (payload: PayMethodSubmission) => Promise<{
    ok: boolean;
    error?: string;
    orderId?: string;
    status?: string;
  }>;
};

export function PayMethodModal({
  isOpen,
  courseTitle,
  courseFee,
  month,
  onClose,
  onSubmitPayment,
}: PayMethodModalProps) {
  const [method, setMethod] = useState<PaymentMethodType>("BANK_DEPOSIT");
  const [referenceNo, setReferenceNo] = useState("");
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [cardSuccessOrderId, setCardSuccessOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg("");
      setSubmitting(false);
      setCardSuccessOrderId(null);
      setProofFileName(null);
      setProofPreview(null);
      setReferenceNo("");
      setCardHolder("");
      setCardNumber("");
      setCardExpiry("");
      setCardCvv("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setErrorMsg("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please choose an image file (JPG, PNG, or WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofPreview(typeof reader.result === "string" ? reader.result : null);
      setProofFileName(file.name);
    };
    reader.readAsDataURL(file);
  }

  function clearProof() {
    setProofPreview(null);
    setProofFileName(null);
  }

  function formatCardNumber(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
  }

  function formatExpiry(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (method === "BANK_DEPOSIT" && !proofPreview) {
      setErrorMsg("Attach deposit slip photo first.");
      return;
    }

    if (method === "ONLINE_PAYMENT" && !proofPreview) {
      setErrorMsg("Attach payment receipt screenshot first.");
      return;
    }

    const cleanCardDigits = cardNumber.replace(/\D/g, "");
    if (method === "CARD_PAYMENT") {
      if (!cardHolder.trim() || cleanCardDigits.length < 12 || cardExpiry.length < 5 || cardCvv.length < 3) {
        setErrorMsg("Enter cardholder name, card number, expiry, and CVV.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await onSubmitPayment({
        method,
        referenceNo: referenceNo.trim() || undefined,
        proofImage: method === "CARD_PAYMENT" ? null : proofPreview,
        proofFileName: method === "CARD_PAYMENT" ? null : proofFileName,
        cardLast4: method === "CARD_PAYMENT" ? cleanCardDigits.slice(-4) : undefined,
        cardHolder: method === "CARD_PAYMENT" ? cardHolder.trim() : undefined,
      });

      if (!result.ok) {
        setErrorMsg(result.error || "Payment failed.");
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      if (method === "CARD_PAYMENT") {
        setCardSuccessOrderId(result.orderId || `CARD-${Date.now()}`);
      } else {
        onClose();
      }
    } catch {
      setErrorMsg("Network error while submitting payment.");
      setSubmitting(false);
    }
  }

  const isSlipOrReceipt = method === "BANK_DEPOSIT" || method === "ONLINE_PAYMENT";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paymethod-card-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl overflow-hidden">
        {/* COMPACT HEADER */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-extrabold">
              <span className="uppercase tracking-wider text-[var(--accent-secondary)]">PayMethod</span>
              <span className="text-[var(--text-muted)]">· {month}</span>
            </div>
            <h2 id="paymethod-card-title" className="text-sm font-black truncate">
              {courseTitle}
            </h2>
            <p className="text-[11px] font-bold text-[var(--text-muted)]">
              Fee:{" "}
              <span className="font-black text-[var(--accent-primary)]">
                LKR {courseFee.toLocaleString()}
              </span>
            </p>
          </div>
          {!cardSuccessOrderId && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* CARD PAYMENT SUCCESS VIEW */}
        {method === "CARD_PAYMENT" && cardSuccessOrderId ? (
          <div className="p-5 text-center space-y-3.5">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black">Payment Successful</h3>
              <p className="text-xs text-[var(--text-muted)]">
                LKR {courseFee.toLocaleString()} paid for {courseTitle} ({month}).
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/70 px-3.5 py-2.5 text-left text-[11px] space-y-1">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Ref</span>
                <span className="font-extrabold text-[var(--accent-primary)]">{cardSuccessOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Status</span>
                <span className="font-extrabold text-emerald-500">PAID</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[var(--accent-primary)] py-2.5 text-xs font-extrabold text-[var(--accent-contrast)]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="p-4 space-y-3.5">
            {/* 3 NEAT PAYMENT MODE BUTTONS */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--bg-main)]/80 p-1 border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setMethod("BANK_DEPOSIT");
                  setErrorMsg("");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-[11px] font-extrabold transition ${
                  method === "BANK_DEPOSIT"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Bank Deposit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod("ONLINE_PAYMENT");
                  setErrorMsg("");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-[11px] font-extrabold transition ${
                  method === "ONLINE_PAYMENT"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Online Pay</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod("CARD_PAYMENT");
                  setErrorMsg("");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-[11px] font-extrabold transition ${
                  method === "CARD_PAYMENT"
                    ? "bg-[var(--accent-primary)] text-[var(--accent-contrast)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                }`}
              >
                <CreditCard className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Card</span>
              </button>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] font-bold text-red-500">
                {errorMsg}
              </div>
            )}

            {/* BANK DEPOSIT OR ONLINE PAYMENT */}
            {isSlipOrReceipt && (
              <div className="space-y-2.5">
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 px-3 py-2 text-[11px] text-[var(--text-muted)]">
                  {method === "BANK_DEPOSIT" ? (
                    <span>
                      Bank: <strong className="text-[var(--text-main)]">HomeTuition.lk</strong> · Acct:{" "}
                      <strong className="text-[var(--text-main)]">0012-3456-7890</strong>
                    </span>
                  ) : (
                    <span>Attach a clear screenshot of your online payment receipt.</span>
                  )}
                </div>

                <input
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder={
                    method === "BANK_DEPOSIT"
                      ? "Slip / branch reference (optional)"
                      : "Payment receipt ref (optional)"
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                />

                {!proofPreview ? (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-main)]/50 px-3 py-3.5 text-xs font-extrabold hover:border-[var(--accent-secondary)] transition">
                    <Upload className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
                    <span>
                      {method === "BANK_DEPOSIT"
                        ? "Upload deposit slip photo"
                        : "Upload payment receipt screenshot"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/60 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold truncate">{proofFileName || "Image attached"}</span>
                      <button
                        type="button"
                        onClick={clearProof}
                        className="font-extrabold text-[var(--accent-secondary)] hover:underline shrink-0"
                      >
                        Change
                      </button>
                    </div>
                    <img
                      src={proofPreview}
                      alt="Payment proof preview"
                      className="h-24 w-full rounded-lg object-contain bg-black/20"
                    />
                  </div>
                )}
              </div>
            )}

            {/* CARD PAYMENT */}
            {method === "CARD_PAYMENT" && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Cardholder name"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="1234 5678 9012 3456"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/YY"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="CVV"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]"
                  />
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Lock className="h-3 w-3 text-[var(--accent-primary)] shrink-0" />
                  <span>Stays open until Payment Successful appears.</span>
                </p>
              </div>
            )}

            {/* COMPACT FOOTER ACTIONS */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2 text-xs font-bold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-extrabold text-[var(--accent-contrast)] disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>
                  {submitting
                    ? method === "CARD_PAYMENT"
                      ? "Processing..."
                      : "Submitting..."
                    : method === "CARD_PAYMENT"
                    ? `Pay LKR ${courseFee.toLocaleString()}`
                    : "Submit"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}