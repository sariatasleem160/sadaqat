import Link from "next/link";
import Logo from "./Logo";

const FOOTER = [
  {
    title: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/working", label: "How it works" },
      { href: "/pricing", label: "Pricing" },
      { href: "/upload/content", label: "Verify content" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/feedback", label: "Feedback" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Sign in" },
      { href: "/signup", label: "Create account" },
      { href: "/forgetPassword", label: "Reset password" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-default bg-app">
      <div className="container-page py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand block */}
          <div className="lg:col-span-5">
            <Logo size="md" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-fg">
              Sadaqat verifies content with grounded AI — every verdict comes with
              the reasons behind it. No invented evidence, no hype.
            </p>
            <p className="mt-6 text-xs text-subtle-fg">
              Sadaqat — صداقت — sincerity, truthfulness.
            </p>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <div className="text-xs font-semibold uppercase tracking-wider text-subtle-fg">
                  {col.title}
                </div>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-sm text-muted-fg hover:text-base-fg transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-default flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-subtle-fg">
            © {new Date().getFullYear()} Sadaqat. All rights reserved.
          </p>
          <p className="text-xs text-subtle-fg">
            Built for clarity, not noise.
          </p>
        </div>
      </div>
    </footer>
  );
}
