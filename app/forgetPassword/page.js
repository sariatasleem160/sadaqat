"use client";

import { useState } from "react";
import MotionProvider, { m } from "../components/MotionProvider";
import { useRouter } from "next/navigation";

export default function ForgetPasswordPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("email"); // "email" or "otp"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const router = useRouter();

  console.log("Forget Password page loaded"); // Debug log

  const validateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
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

  const validateNewPassword = () => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      setError("Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character.");
      return false;
    }
    return true;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (validateEmail()) {
      try {
        const response = await fetch("/api/auth/forget-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, action: "send-otp" }),
        });
        const data = await response.json();
        console.log("Email Submit Response:", response.status, data);
        setLoading(false);
        if (response.ok) {
          setStep("otp");
        } else {
          setError(data.error || "Failed to send OTP");
        }
      } catch (err) {
        console.error("Email Submit Error:", err);
        setLoading(false);
        setError("An error occurred. Please try again.");
      }
    } else {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (validateOtp() && validateNewPassword()) {
      try {
        const response = await fetch("/api/auth/forget-password", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword }),
        });
        const data = await response.json();
        console.log("Otp Submit Response:", response.status, data);
        setLoading(false);
        if (response.ok) {
          alert("Password reset successful! Redirecting to login...");
          setTimeout(() => router.push("/login"), 2000);
        } else {
          setError(data.error || "Password reset failed");
        }
      } catch (err) {
        console.error("Otp Submit Error:", err);
        setLoading(false);
        setError("An error occurred. Please try again.");
      }
    } else {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/forget-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, action: "resend-otp" }),
      });
      const data = await response.json();
      console.log("Resend OTP Response:", response.status, data);
      setResendLoading(false);
      if (response.ok) {
        setError("OTP resent successfully. Check your email.");
      } else {
        setError(data.error || "Failed to resend OTP");
      }
    } catch (err) {
      console.error("Resend OTP Error:", err);
      setResendLoading(false);
      setError("An error occurred while resending OTP.");
    }
  };

  return (
    <MotionProvider>
      <main className="min-h-screen flex flex-col items-center bg-transparent relative overflow-hidden">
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
        className="max-w-md w-full px-6 py-16 text-center z-10"
        >
          <m.div
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="backdrop-blur-lg bg-white/80 p-10 rounded-3xl shadow-2xl border border-gray-200"
          >
            <m.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl font-extrabold text-gray-900 mb-2"
            >
              Forget Password
            </m.h1>

            <m.p
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-gray-600 mb-8"
            >
              Reset your password to regain access 🔑
            </m.p>

            <m.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            onSubmit={step === "email" ? handleEmailSubmit : handleOtpSubmit}
            className="space-y-6 text-left"
          >
            {step === "email" ? (
              <div className="relative">
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="peer w-full p-4 pt-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-300 placeholder-transparent text-gray-700"
                />
                <label className="absolute left-3 top-2 text-gray-400 text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                  Email
                </label>
              </div>
            ) : (
              <>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="peer w-full p-4 pt-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-300 placeholder-transparent text-gray-700"
                  />
                  <label className="absolute left-3 top-2 text-gray-400 text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                    OTP
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="peer w-full p-4 pt-6 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition duration-300 placeholder-transparent text-gray-700"
                  />
                  <label className="absolute left-3 top-2 text-gray-400 text-sm transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-500 peer-focus:top-2 peer-focus:text-sm peer-focus:text-sky-600">
                    New Password
                  </label>
                </div>
              </>
            )}

            <m.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Processing..."
                : step === "email"
                ? "Send OTP"
                : "Reset Password"}
            </m.button>

            {step === "otp" && (
              <m.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                disabled={resendLoading}
                onClick={handleResendOtp}
                className="w-full mt-2 text-sky-600 hover:text-sky-800 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {resendLoading ? "Resending..." : "Resend OTP here"}
              </m.button>
            )}

            {error && <p className="text-red-500 text-sm">{error}</p>}
          </m.form>

            <m.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-6 text-sm text-gray-600"
          >
            Remember your password?{" "}
            <a href="/login" className="text-cyan-700 font-semibold hover:underline">
              Log In
            </a>
          </m.p>
          </m.div>
        </m.div>
      </main>
    </MotionProvider>
  );
}