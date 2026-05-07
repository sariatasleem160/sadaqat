"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "../components/SessionProvider";
import EmailInput from "../components/EmailInput";
import AuthShell, {
  AuthDivider,
  AuthError,
  AuthFooterLink,
  AuthSuccess,
  GoogleButton,
} from "../components/AuthShell";

export default function SignupPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const router = useRouter();
  const { login } = useSession();

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) return;
    const existing = document.querySelector('script[data-google-identity="true"]');
    if (existing) {
      setGoogleReady(true);
      return;
    }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.dataset.googleIdentity = "true";
    s.onload = () => setGoogleReady(true);
    s.onerror = () => setGoogleReady(false);
    document.head.appendChild(s);
  }, []);

  const handleGoogleSignIn = async () => {
    setError("");
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError("Google sign-in isn’t configured.");
      return;
    }
    if (!googleReady || !window.google?.accounts?.id) {
      setError("Google sign-in is still loading. Try again.");
      return;
    }

    try {
      setLoading(true);
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp) => {
          try {
            const r = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: resp.credential }),
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data?.error || "Google sign-in failed.");
            login(data.user);
            router.refresh();
            router.push("/upload");
          } catch (err) {
            setError(err?.message || "Google sign-in failed.");
          } finally {
            setLoading(false);
          }
        },
      });

      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          setLoading(false);
        }
      });
    } catch (err) {
      setLoading(false);
      setError(err?.message || "Google sign-in failed.");
    }
  };

  const validateForm = () => {
    if (!/^[a-zA-Z0-9_]{3,}$/.test(username)) {
      setError("Username must be at least 3 characters — letters, numbers, or underscore only.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That email doesn’t look right.");
      return false;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password)) {
      setError("Password needs 8+ characters, an uppercase, a lowercase, a number and a symbol.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!validateForm()) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      setLoading(false);
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          router.push("/login");
        }, 1500);
      } else {
        setError(data.error || "Sign up failed.");
      }
    } catch {
      setLoading(false);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <AuthShell
      title={
        <>
          Create your
          <br />
          <span className="italic text-muted-fg">Sadaqat account.</span>
        </>
      }
      subtitle="Start verifying content in under a minute."
      footer={<AuthFooterLink href="/login" prompt="Already have an account?" label="Sign in" />}
    >
      <GoogleButton onClick={handleGoogleSignIn} disabled={loading} />

      <AuthDivider>or with email</AuthDivider>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username" className="label">Username</label>
          <input
            id="username"
            type="text"
            placeholder="yourname"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="field"
            autoComplete="username"
          />
        </div>

        <EmailInput value={email} onChange={(e) => setEmail(e.target.value)} />

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field pr-11"
              autoComplete="new-password"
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
          <p className="mt-2 text-xs text-subtle-fg">
            8+ characters with an uppercase, a lowercase, a number, and a symbol.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full justify-center"
        >
          {loading ? "Creating account…" : "Create account"}
        </button>

        <AuthSuccess message={success ? "Account created. Redirecting to sign in…" : ""} />
        {!success && <AuthError message={error} />}

        <p className="text-xs text-subtle-fg text-center">
          By creating an account you agree to our terms and privacy policy.
        </p>
      </form>
    </AuthShell>
  );
}
