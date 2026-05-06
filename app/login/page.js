"use client";

import { useState } from "react";
import { EyeIcon, EyeSlashIcon, CheckCircleIcon, ExclamationCircleIcon } from "@heroicons/react/24/outline";
import MotionProvider, { m } from "../components/MotionProvider";
import { useRouter } from "next/navigation";
import { useSession } from "../components/SessionProvider";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("form"); // "form" or "otp"
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const router = useRouter(); // Use router for client-side redirect
  const { login } = useSession();

  const validateForm = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return false;
    }
    return true;
  };

  const validateOtp = () => {
    const otpRegex = /^\d{6}$/;
    if (!otpRegex.test(otp)) {
      setError("OTP must be a 6-digit number.");
      return false;
    }
    return true;
  };

  const handleGenerateOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (validateForm()) {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, action: "login" }),
      });
      const data = await response.json();
      setLoading(false);
      if (response.ok) {
        if (data.message.includes("OTP sent")) {
          setStep("otp");
          setIsNewUser(false);
        } else {
          setSuccess("Login successful! Redirecting…");
          const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
          login(data.user);
          router.refresh();
          setTimeout(() => router.push(redirectPath), 2000);
          setEmail("");
          setPassword("");
          setIsNewUser(false);
        }
      } else {
        setIsNewUser(data.isNewUser || false);
        setError(data.error || "Failed to generate OTP");
      }
    } else {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (validateForm()) {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, action: "login" }),
      });
      const data = await response.json();
      setLoading(false);
      if (response.ok) {
        if (data.message.includes("OTP sent")) {
          setError("Please use OTP for login.");
          setIsNewUser(true);
        } else {
          setSuccess("Login successful! Redirecting…");
          const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
          login(data.user);
          router.refresh();
          setTimeout(() => router.push(redirectPath), 2000);
          setEmail("");
          setPassword("");
          setIsNewUser(false);
        }
      } else {
        setIsNewUser(data.isNewUser || false);
        setError(data.error || "Login failed");
      }
    } else {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (validateOtp()) {
      const response = await fetch("/api/auth", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();
      setLoading(false);
      if (response.ok) {
        setSuccess("Login successful! Redirecting…");
        const redirectPath = data.user?.role === "admin" ? "/admin" : "/upload";
        login(data.user);
        router.refresh();
        setTimeout(() => router.push(redirectPath), 2000);
        setStep("form");
        setEmail("");
        setPassword("");
        setOtp("");
        setIsNewUser(false);
      } else {
        setError(data.error || "Verification failed");
      }
    } else {
      setLoading(false);
    }
  };

  return (
    <MotionProvider>
      <main className="min-h-screen flex flex-col items-center bg-transparent relative overflow-hidden">
        {/* Background blobs remain the same */}
        <m.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 0.25, scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
          className="absolute top-20 left-10 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl"
        />
        <m.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 0.25, scale: 1 }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
          className="absolute bottom-20 right-10 w-96 h-96 bg-sky-300 rounded-full mix-blend-multiply filter blur-3xl"
        />

        <m.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-md w-full px-4 sm:px-6 py-8 sm:py-16 text-center z-10"
        >
          <m.div
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="glass p-6 sm:p-10 rounded-2xl sm:rounded-3xl shadow-2xl"
          >
            <m.h1
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[color:var(--glass-text)] mb-2"
            >
              Log In
            </m.h1>

            <m.p
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-sm sm:text-base text-[color:var(--glass-muted)] mb-6 sm:mb-8"
            >
              Access your account to verify content 🔐
            </m.p>

            <m.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="space-y-6 text-left"
            >
              {step === "form" ? (
                <>
                  {/* Email and Password inputs remain the same */}
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="peer w-full p-4 pt-6 rounded-lg border border-[color:var(--field-border)] bg-[color:var(--field-bg)] focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-300 placeholder-transparent text-[color:var(--glass-text)]"
                    />
                    <label className="absolute left-3 top-2 text-[color:var(--glass-muted)] text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-[color:var(--glass-muted)] peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                      Email
                    </label>
                  </div>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="peer w-full p-4 pt-6 rounded-lg border border-[color:var(--field-border)] bg-[color:var(--field-bg)] focus:outline-none focus:ring-2 focus:ring-sky-500 pr-12 transition duration-300 placeholder-transparent text-[color:var(--glass-text)]"
                    />
                    <label className="absolute left-3 top-2 text-[color:var(--glass-muted)] text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-[color:var(--glass-muted)] peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[color:var(--glass-muted)] hover:text-sky-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-6 w-6" />
                      ) : (
                        <EyeIcon className="h-6 w-6" />
                      )}
                    </button>
                  </div>

                  <div className="flex space-x-4">
                    {isNewUser && (
                      <m.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={handleGenerateOtp}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-indigo-500 to-sky-500 hover:from-indigo-600 hover:to-sky-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Processing..." : "Generate OTP"}
                      </m.button>
                    )}

                    <m.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={handleLoginSubmit}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? "Processing..." : "Login"}
                    </m.button>
                  </div>
                </>
              ) : (
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="peer w-full p-4 pt-6 rounded-lg border border-[color:var(--field-border)] bg-[color:var(--field-bg)] focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-300 placeholder-transparent text-[color:var(--glass-text)]"
                    />
                    <label className="absolute left-3 top-2 text-[color:var(--glass-muted)] text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-[color:var(--glass-muted)] peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                      OTP
                    </label>
                  </div>

                  <m.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={handleOtpSubmit}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                  >
                    {loading ? "Processing..." : "Verify OTP and Log In"}
                  </m.button>
                </div>
              )}

              {success && (
                <m.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3"
                >
                  <CheckCircleIcon className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-emerald-400">Welcome back!</p>
                    <p className="text-xs text-emerald-300/80 mt-0.5">{success}</p>
                  </div>
                </m.div>
              )}
              {error && !success && (
                <m.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3"
                >
                  <ExclamationCircleIcon className="w-5 h-5 text-rose-400 shrink-0" />
                  <p className="text-sm font-semibold text-rose-400">{error}</p>
                </m.div>
              )}
            </m.form>

            <m.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-6 text-sm text-[color:var(--glass-muted)]"
            >
              Don’t have an account?{" "}
              <a href="/signup" className="text-violet-600 font-semibold hover:underline">
                Sign Up
              </a>
            </m.p>
          </m.div>
        </m.div>
      </main>
    </MotionProvider>
  );
}