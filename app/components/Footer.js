import Link from "next/link";
import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full px-6 py-10">
      <div className="max-w-7xl mx-auto rounded-3xl px-6 py-8 shadow-sm border border-[color:var(--glass-border)] bg-transparent">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 justify-items-center">
        {/* Navigation Links */}
        <div className="space-y-4 text-center">
          <h3 className="text-xl font-bold text-[color:var(--glass-text)]">Quick Links</h3>
          <ul className="space-y-2">
            {[
              { href: "/contact", label: "Contact Us" },
            ].map((link) => (
              <li key={link.href} className="transition-transform duration-200 hover:translate-x-1">
                <Link href={link.href} className="text-sm font-medium text-[color:var(--glass-muted)] hover:text-violet-600">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Social Media */}
        <div className="space-y-4 text-center">
          <h3 className="text-xl font-bold text-[color:var(--glass-text)]">Connect With Us</h3>
          <div className="flex space-x-4 justify-center">
            {[
              { icon: Facebook, href: "https://facebook.com" },
              { icon: Twitter, href: "https://twitter.com" },
              { icon: Instagram, href: "https://instagram.com" },
              { icon: Linkedin, href: "https://linkedin.com" },
            ].map((social, index) => (
              <a
                key={index}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--glass-muted)] hover:text-violet-600 transition-transform duration-200 hover:scale-110"
              >
                <social.icon className="w-6 h-6" />
              </a>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-sm text-[color:var(--glass-muted)]">
            &copy; {new Date().getFullYear()} Sadaqat. All rights reserved.
          </p>
        </div>
      </div>
      </div>
    </footer>
  );
}
