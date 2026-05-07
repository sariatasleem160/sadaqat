"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import EmailInput from "../components/EmailInput";
import AuthShell, {
  AuthError,
  AuthFooterLink,
  AuthSuccess,
} from "../components/AuthShell";

export default function ForgetPasswordPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("email"); // "email" | "otp"
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const router = useRouter();

  const validateEmail = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email doesn’t look right.");
      return false;
    }
    return true;
  };

  const validateOtp = () => {
    if (!/^\d{6}$/.test(otp)) {
      setError("OTP must be a 6-digit number.");
      return false;
    }
    return true;
  };

  const validateNewPassword = () => {
    if (
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
        newPassword
      )
    ) {
      setError(
        "Password needs 8+ characters, an uppercase, a lowercase, a number and a symbol."
      );
      return false;
    }
    return true;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    if (!validateEmail()) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/forget-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, action: "send-otp" }),
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        setStep("otp");
        setSuccess("Check your inbox for the 6-digit code.");
      } else {
        setError(data.error || "Couldn’t send a code. Try again.");
      }
    } catch {
      setLoading(false);
      setError("Something went wrong. Please try again.");
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    if (!validateOtp() || !validateNewPassword()) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/forget-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        setSuccess("Password reset. Redirecting to sign in…");
        setTimeout(() => router.push("/login"), 1500);
      } else {
        setError(data.error || "Reset failed.");
      }
    } catch {
      setLoading(false);
      setError("Something went wrong. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/forget-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, action: "resend-otp" }),
      });
      const data = await res.json();
      setResendLoading(false);
      if (res.ok) setSuccess("New code sent. Check your inbox.");
      else setError(data.error || "Couldn’t resend the code.");
    } catch {
      setResendLoading(false);
      setError("Something went wrong while resending.");
    }
  };

  return (
    <AuthShell
      title={
        <>
          Reset
          <br />
          <span className="italic text-muted-fg">your password.</span>
        </>
      }
      subtitle={
        step === "email"
          ? "Enter your email and we’ll send you a one-time code."
          : "Enter the 6-digit code and your new password."
      }
      footer={
        <AuthFooterLink href="/login" prompt="Remembered it?" label="Back to sign in" />
      }
    >
      <form
        className="space-y-5"
        onSubmit={step === "email" ? handleEmailSubmit : handleOtpSubmit}
      >
        {step === "email" ? (
          <>
            <EmailInput value={email} onChange={(e) => setEmail(e.target.value)} />
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full justify-center"
            >
              {loading ? "Sending code…" : "Send reset code"}
            </button>
          </>
        ) : (
          <>
            <div>
              <label htmlFor="otp" className="label">One-time code</label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="field tabular-nums tracking-[0.4em] text-center"
              />
              <p className="mt-2 text-xs text-subtle-fg">Sent to {email}.</p>
            </div>
            <div>
              <label htmlFor="new-password" className="label">New password</label>
              <input
                id="new-password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="field"
                autoComplete="new-password"
              />
              <p className="mt-2 text-xs text-subtle-fg">
                8+ characters with an uppercase, a lowercase, a number, and a symbol.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg w-full justify-center"
              >
                {loading ? "Resetting…" : "Reset password"}
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading}
                className="btn btn-ghost btn-sm w-full justify-center"
              >
                {resendLoading ? "Sending…" : "Resend code"}
              </button>
            </div>
          </>
        )}

        <AuthSuccess message={success} />
        {!success && <AuthError message={error} />}
      </form>
    </AuthShell>
  );
}
