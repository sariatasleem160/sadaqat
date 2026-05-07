import Link from "next/link";
import Logo from "./Logo";
import { Quote } from "lucide-react";

/**
 * Two-column auth layout.
 * Left: form (children).
 * Right: brand panel with editorial quote.
 */
export default function AuthShell({
  title,
  subtitle,
  footer,
  children,
}) {
  return (
    <div className="min-h-[calc(100vh-var(--nav-h))] grid grid-cols-1 lg:grid-cols-12">
      {/* Form column */}
      <div className="lg:col-span-7 flex items-center justify-center px-6 py-12 sm:py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <Logo size="md" />
          </div>

          <h1
            className="font-serif text-4xl sm:text-5xl leading-[1.05] tracking-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-3 text-muted-fg leading-relaxed">{subtitle}</p>
          )}

          <div className="mt-10">{children}</div>

          {footer && (
            <p className="mt-8 text-sm text-muted-fg text-center">{footer}</p>
          )}
        </div>
      </div>

      {/* Brand column */}
      <aside
        className="hidden lg:flex lg:col-span-5 relative border-l border-default p-12 flex-col justify-between"
        style={{ background: "var(--surface-2)" }}
      >
        <Logo size="md" />

        <figure className="max-w-sm">
          <Quote className="h-7 w-7 text-subtle-fg" aria-hidden="true" />
          <blockquote
            className="mt-5 font-serif text-2xl leading-snug italic"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            &ldquo;If we cannot verify something, we say so. We will never
            fabricate a source to support a verdict.&rdquo;
          </blockquote>
          <figcaption className="mt-5 text-sm text-muted-fg">
            The principle behind every Sadaqat decision.
          </figcaption>
        </figure>

        <div className="text-xs text-subtle-fg">
          <p>Sadaqat — صداقت — sincerity, truthfulness.</p>
          <p className="mt-1">© {new Date().getFullYear()} Sadaqat.</p>
        </div>
      </aside>
    </div>
  );
}

export function AuthDivider({ children = "or" }) {
  return (
    <div className="my-6 flex items-center gap-3" role="separator" aria-orientation="horizontal">
      <div className="h-px flex-1" style={{ background: "var(--border)" }} />
      <span className="text-xs uppercase tracking-wider text-subtle-fg">{children}</span>
      <div className="h-px flex-1" style={{ background: "var(--border)" }} />
    </div>
  );
}

export function AuthError({ message }) {
  if (!message) return null;
  return (
    <div
      className="mt-4 flex items-start gap-2 rounded-md p-3 text-sm"
      style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
    >
      <span aria-hidden="true">!</span>
      <p>{message}</p>
    </div>
  );
}

export function AuthSuccess({ message }) {
  if (!message) return null;
  return (
    <div
      className="mt-4 flex items-start gap-2 rounded-md p-3 text-sm"
      style={{ background: "var(--success-soft)", color: "var(--success)" }}
    >
      <span aria-hidden="true">✓</span>
      <p>{message}</p>
    </div>
  );
}

export function GoogleButton({ onClick, disabled, children = "Continue with Google" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="btn btn-secondary btn-lg w-full justify-center"
    >
      <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.724 32.657 29.25 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.941 6.053 29.695 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 16.108 19.027 12 24 12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.941 6.053 29.695 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
        <path fill="#4CAF50" d="M24 44c5.143 0 10.289-1.977 14.005-5.684l-6.463-5.308C29.66 34.758 26.999 36 24 36c-5.229 0-9.689-3.323-11.276-7.946l-6.522 5.024C9.505 39.556 16.227 44 24 44z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.708 2.002-2.02 3.694-3.761 4.908h.002l6.463 5.308C36.86 39.268 44 35 44 24c0-1.341-.138-2.65-.389-3.917z" />
      </svg>
      {children}
    </button>
  );
}

export function AuthFooterLink({ href, prompt, label }) {
  return (
    <span>
      {prompt}{" "}
      <Link href={href} className="text-base-fg font-medium underline-offset-4 hover:underline">
        {label}
      </Link>
    </span>
  );
}
