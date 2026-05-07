"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "../components/SessionProvider";
import EmailInput from "../components/EmailInput";
import AuthShell, {
  AuthError,
  AuthSuccess,
  AuthFooterLink,
} from "../components/AuthShell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const router = useRouter();
  const { login } = useSession();

  const validateForm = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email doesn’t look right.");
      return false;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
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

  const handleGenerateOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!validateForm()) {
      setLoading(false);
      return;
    }
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, action: "login" }),
    });
    const data = await response.json();
    setLoading(false);
    if (response.ok) {
      if (data.message?.includes("OTP sent")) {
        setStep("otp");
        setIsNewUser(false);
      } else {
        setSuccess("Welcome back. Redirecting…");
        const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
        login(data.user);
        router.refresh();
        setTimeout(() => router.push(redirectPath), 1200);
      }
    } else {
      setIsNewUser(data.isNewUser || false);
      setError(data.error || "Couldn’t generate an OTP.");
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!validateForm()) {
      setLoading(false);
      return;
    }
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, action: "login" }),
    });
    const data = await response.json();
    setLoading(false);
    if (response.ok) {
      if (data.message?.includes("OTP sent")) {
        setError("This account requires OTP — request one to continue.");
        setIsNewUser(true);
      } else {
        setSuccess("Welcome back. Redirecting…");
        const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
        login(data.user);
        router.refresh();
        setTimeout(() => router.push(redirectPath), 1200);
      }
    } else {
      setIsNewUser(data.isNewUser || false);
      setError(data.error || "Sign in failed.");
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!validateOtp()) {
      setLoading(false);
      return;
    }
    const response = await fetch("/api/auth", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });
    const data = await response.json();
    setLoading(false);
    if (response.ok) {
      setSuccess("Verified. Redirecting…");
      const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
      login(data.user);
      router.refresh();
      setTimeout(() => router.push(redirectPath), 1200);
    } else {
      setError(data.error || "Verification failed.");
    }
  };

  return (
    <AuthShell
      title={
        <>
          Welcome
          <br />
          <span className="italic text-muted-fg">back.</span>
        </>
      }
      subtitle="Sign in to your Sadaqat account."
      footer={
        <AuthFooterLink
          href="/signup"
          prompt="Don’t have an account?"
          label="Create one"
        />
      }
    >
      <form className="space-y-5" onSubmit={step === "otp" ? handleOtpSubmit : handleLoginSubmit}>
        {step === "form" ? (
          <>
            <EmailInput
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="label">Password</label>
                <a
                  href="/forgetPassword"
                  className="text-xs text-muted-fg hover:text-base-fg underline-offset-4 hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-subtle-fg hover:text-base-fg"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-lg w-full justify-center"
              >
                {loading ? "Signing in…" : "Sign in"}
              </button>
              {isNewUser && (
                <button
                  type="button"
                  onClick={handleGenerateOtp}
                  disabled={loading}
                  className="btn btn-secondary btn-lg w-full justify-center"
                >
                  {loading ? "Sending…" : "Send OTP instead"}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-5">
            <div>
              <label htmlFor="otp" className="label">One-time code</label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                placeholder="6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="field tabular-nums tracking-[0.4em] text-center"
                maxLength={6}
              />
              <p className="mt-2 text-xs text-subtle-fg">
                Sent to {email}.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg w-full justify-center"
            >
              {loading ? "Verifying…" : "Verify and sign in"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("form");
                setOtp("");
                setError("");
              }}
              className="btn btn-ghost btn-sm w-full justify-center"
            >
              ← Back to password
            </button>
          </div>
        )}

        <AuthSuccess message={success} />
        {!success && <AuthError message={error} />}
      </form>
    </AuthShell>
  );
}
