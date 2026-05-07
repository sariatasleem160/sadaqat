import Link from "next/link";

/**
 * Sadaqat brand mark.
 * - Static, no animation gimmicks.
 * - Mark is a stylised verified shield. Wordmark uses the editorial serif.
 */
export default function Logo({ size = "md", asLink = true, withText = true, className = "" }) {
  const dim = size === "sm" ? 22 : size === "lg" ? 32 : 26;
  const text =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-xl";

  const inner = (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Mark dim={dim} />
      {withText && (
        <span
          className={`font-serif ${text} font-normal tracking-tight leading-none text-base-fg`}
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Sadaqat
        </span>
      )}
    </span>
  );

  if (!asLink) return inner;

  return (
    <Link
      href="/"
      aria-label="Sadaqat — Home"
      className="inline-flex items-center rounded-md transition-opacity hover:opacity-85"
    >
      {inner}
    </Link>
  );
}

function Mark({ dim }) {
  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-hidden="true"
    >
      {/* Shield silhouette */}
      <path
        d="M16 2.5l11.5 4.2v9.6c0 7.1-5.0 12.5-11.5 13.2C9.5 28.8 4.5 23.4 4.5 16.3V6.7L16 2.5z"
        fill="var(--text)"
      />
      {/* Inner cyan check */}
      <path
        d="M10.5 16.4l3.6 3.6 7.4-7.4"
        stroke="var(--accent)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
