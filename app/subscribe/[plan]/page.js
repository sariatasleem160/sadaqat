"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "../../components/SessionProvider";
import {
  Banknote,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  Copy,
  Check,
  Printer,
  ArrowUpRight,
} from "lucide-react";

const PLANS = {
  standard: {
    name: "Standard",
    amount: 1799,
    features: [
      "100 text verifications per day",
      "Unlimited image verification",
      "Assistant — Enhanced + Explainer",
      "30-day verification history",
    ],
  },
  premium: {
    name: "Premium",
    amount: 2599,
    features: [
      "Everything in Standard",
      "Unlimited text verification",
      "Video verification",
      "Priority support",
      "Unlimited history",
    ],
  },
};

const BANK = {
  bankName:     "Meezan Bank",
  accountTitle: "Sadaqat (Pvt.)",
  accountNo:    "0123-4567890-1",
  iban:         "PK70MEZN0000000012345678",
  branch:       "Online / Any Meezan branch",
};

const ALLOWED_EXTS = ["jpg", "jpeg", "png", "gif", "webp"];

export default function SubscribePage() {
  const { plan: planId } = useParams();
  const router = useRouter();
  const { user, sessionChecked } = useSession();

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const fileRef = useRef(null);

  const plan = PLANS[planId];

  useEffect(() => {
    if (!plan) router.replace("/pricing");
  }, [plan, router]);

  useEffect(() => {
    if (sessionChecked && !user) router.replace("/login");
  }, [sessionChecked, user, router]);

  if (!plan || !sessionChecked || !user) return null;

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    });
  };

  const validateFile = (f) => {
    if (!f) return "Please attach a payment proof image.";
    const ext = f.name.split(".").pop().toLowerCase();
    if (!ALLOWED_EXTS.includes(ext))
      return "Only JPG, PNG, GIF, or WebP images are accepted.";
    if (f.size > 10 * 1024 * 1024) return "File must be under 10 MB.";
    return null;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    const err = validateFile(dropped);
    if (err) {
      setError(err);
      return;
    }
    setFile(dropped);
    setError("");
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const err = validateFile(selected);
    if (err) {
      setError(err);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setFile(selected);
    setError("");
  };

  const handleSubmit = async () => {
    const err = validateFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setLoading(true);

    const fd = new FormData();
    fd.append("plan", planId);
    fd.append("proof", file);

    try {
      const res = await fetch("/api/subscribe", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed. Please try again.");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container-page py-20 max-w-xl">
        <div className="card card-padded text-center py-12">
          <CheckCircle2
            className="mx-auto h-10 w-10"
            style={{ color: "var(--success)" }}
          />
          <h1
            className="mt-5 font-serif text-3xl sm:text-4xl leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Request submitted.
          </h1>
          <p className="mt-3 text-muted-fg max-w-md mx-auto">
            Your payment proof for the{" "}
            <span className="font-medium text-base-fg">{plan.name}</span> plan
            has been received.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-fg">
            <Clock className="h-4 w-4" /> Admin review usually takes within 24 hours.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => router.push("/upload")} className="btn btn-primary btn-lg">
              Open dashboard
            </button>
            <button onClick={() => router.push("/pricing")} className="btn btn-secondary btn-lg">
              Back to pricing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 max-w-5xl">
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="text-sm text-muted-fg hover:text-base-fg underline-offset-4 hover:underline"
        >
          ← Back to pricing
        </button>
        <div className="mt-3 flex items-center gap-3">
          <span
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-default text-base-fg"
            style={{ background: "var(--surface-2)" }}
          >
            <Banknote className="h-4 w-4" />
          </span>
          <div>
            <h1
              className="font-serif text-3xl sm:text-4xl tracking-tight leading-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Subscribe — {plan.name}
            </h1>
            <p className="text-sm text-muted-fg">
              PKR {plan.amount.toLocaleString()} · 30 days · Bank transfer
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: instructions + upload */}
        <div className="lg:col-span-3 space-y-5">
          {/* Step 1 */}
          <section className="card card-padded">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold"
                style={{ background: "var(--text)", color: "var(--bg)" }}
              >
                1
              </span>
              <h2 className="text-base font-semibold tracking-tight">
                Complete the bank transfer
              </h2>
            </div>
            <p className="mt-3 text-sm text-muted-fg">
              Transfer exactly{" "}
              <span className="font-medium text-base-fg">
                PKR {plan.amount.toLocaleString()}
              </span>{" "}
              to the account below. Use your registered email as the transfer
              reference.
            </p>

            <dl className="mt-5 border border-default rounded-md divide-y divide-default overflow-hidden">
              {[
                { label: "Bank",          value: BANK.bankName,     key: "bank" },
                { label: "Account title", value: BANK.accountTitle, key: "title" },
                { label: "Account No.",   value: BANK.accountNo,    key: "account" },
                { label: "IBAN",          value: BANK.iban,         key: "iban" },
                { label: "Branch",        value: BANK.branch,       key: "branch" },
                { label: "Amount",        value: `PKR ${plan.amount.toLocaleString()}`, key: "amount" },
                { label: "Reference",     value: user.email,        key: "ref" },
              ].map(({ label, value, key }) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-surface-2 transition-colors group"
                >
                  <div className="min-w-0">
                    <dt className="text-xs uppercase tracking-wider text-subtle-fg">
                      {label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-base-fg truncate tabular-nums">
                      {value}
                    </dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(value, key)}
                    className="opacity-0 group-hover:opacity-100 inline-flex h-7 w-7 items-center justify-center rounded-md border border-default text-muted-fg hover:text-base-fg transition-opacity"
                    aria-label={`Copy ${label}`}
                  >
                    {copied === key ? (
                      <Check className="h-3.5 w-3.5" style={{ color: "var(--success)" }} />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </dl>

            <button
              onClick={() => window.print()}
              className="btn btn-secondary btn-sm mt-4 w-full justify-center"
            >
              <Printer className="h-3.5 w-3.5" /> Print payment slip
            </button>
          </section>

          {/* Step 2 */}
          <section className="card card-padded">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold"
                style={{ background: "var(--text)", color: "var(--bg)" }}
              >
                2
              </span>
              <h2 className="text-base font-semibold tracking-tight">
                Upload payment proof
              </h2>
            </div>
            <p className="mt-3 text-sm text-muted-fg">
              Screenshot or photo of your bank receipt. JPG, PNG, GIF, or WebP — under 10 MB.
            </p>

            <label
              htmlFor="proof-upload"
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`mt-5 block rounded-md cursor-pointer border p-8 text-center transition-colors ${
                isDragging
                  ? "border-base-fg bg-surface-2"
                  : file
                  ? "border-default"
                  : "border-default border-dashed hover:bg-surface-2"
              }`}
            >
              <input
                id="proof-upload"
                type="file"
                accept=".jpg,.jpeg,.png,.gif,.webp"
                className="hidden"
                ref={fileRef}
                onChange={handleFileChange}
              />
              {file ? (
                <>
                  <CheckCircle2
                    className="mx-auto h-8 w-8"
                    style={{ color: "var(--success)" }}
                  />
                  <p className="mt-3 text-sm font-medium text-base-fg">{file.name}</p>
                  <p className="text-xs text-subtle-fg">
                    {(file.size / 1024).toFixed(0)} KB · Click to change
                  </p>
                </>
              ) : (
                <>
                  <UploadCloud className="mx-auto h-8 w-8 text-subtle-fg" />
                  <p className="mt-3 text-sm font-medium text-base-fg">
                    {isDragging ? "Drop the file" : "Drag & drop or click to browse"}
                  </p>
                  <p className="text-xs text-subtle-fg">Bank receipt screenshot</p>
                </>
              )}
            </label>

            {error && (
              <div
                className="mt-4 flex items-start gap-2 rounded-md p-3 text-sm"
                style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!file || loading}
              className="btn btn-primary btn-lg mt-5 w-full justify-center"
            >
              {loading ? "Submitting…" : "Submit subscription request"}
            </button>

            <p className="text-xs text-subtle-fg mt-3 text-center leading-relaxed">
              By submitting, you confirm that the bank transfer has been completed.
              Activation within 24 hours of admin review.
            </p>
          </section>
        </div>

        {/* Right: plan summary */}
        <aside className="lg:col-span-2 space-y-5">
          <section className="card card-padded">
            <p className="eyebrow">Your selection</p>
            <h3
              className="mt-3 font-serif text-3xl leading-tight tracking-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {plan.name}
            </h3>
            <p className="mt-1 text-sm text-muted-fg">
              <span
                className="font-serif text-2xl tabular-nums text-base-fg"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                PKR {plan.amount.toLocaleString()}
              </span>{" "}
              / 30 days
            </p>

            <ul className="mt-5 space-y-3 border-t border-default pt-5">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-base-fg">
                  <CheckCircle2
                    className="h-4 w-4 mt-0.5 shrink-0"
                    style={{ color: "var(--success)" }}
                  />
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="card card-padded">
            <p className="eyebrow">How it works</p>
            <ol className="mt-5 space-y-4">
              {[
                "Copy the bank details and complete the transfer.",
                "Save a screenshot of the receipt.",
                "Upload the proof and submit.",
                "Admin reviews and activates within 24 hours.",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm">
                  <span
                    className="font-serif text-base leading-none tabular-nums w-6 shrink-0 text-subtle-fg"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-muted-fg leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="card card-padded text-sm text-muted-fg">
            Questions? Email{" "}
            <a
              href="mailto:support@sadaqat.app"
              className="text-base-fg underline-offset-4 hover:underline"
            >
              support@sadaqat.app
            </a>{" "}
            or check the{" "}
            <a
              href="/pricing"
              className="text-base-fg underline-offset-4 hover:underline"
            >
              pricing FAQ
            </a>
            .
            <a
              href="/pricing"
              className="mt-3 inline-flex items-center gap-1 text-base-fg text-sm font-medium underline-offset-4 hover:underline"
            >
              Compare plans
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
