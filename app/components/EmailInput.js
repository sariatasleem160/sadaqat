"use client";

import { useState, useRef, useEffect, useCallback } from "react";

const DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "live.com"];

export default function EmailInput({
  value,
  onChange,
  className,
  label = "Email",
  id = "email",
  ...props
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [activeIdx, setActiveIdx]     = useState(-1);
  const [open, setOpen]               = useState(false);
  const containerRef                  = useRef(null);
  const inputRef                      = useRef(null);

  useEffect(() => {
    const atIdx = value.indexOf("@");
    if (atIdx === -1) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const prefix = value.slice(0, atIdx + 1);
    const typed  = value.slice(atIdx + 1).toLowerCase();

    const filtered = DOMAINS.filter((d) => d.startsWith(typed)).map((d) => prefix + d);
    setSuggestions(filtered);
    setOpen(filtered.length > 0);
    setActiveIdx(-1);
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const pick = useCallback(
    (s) => {
      onChange({ target: { value: s } });
      setOpen(false);
      inputRef.current?.focus();
    },
    [onChange]
  );

  const handleKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" || e.key === "Tab") {
      if (activeIdx >= 0) {
        e.preventDefault();
        pick(suggestions[activeIdx]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="email"
        placeholder="you@email.com"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        className={className || "field"}
        {...props}
      />

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 z-50 rounded-md border border-default bg-surface shadow-lg overflow-hidden"
        >
          {suggestions.map((s, idx) => {
            const atIdx  = s.indexOf("@");
            const local  = s.slice(0, atIdx + 1);
            const domain = s.slice(atIdx + 1);
            return (
              <li
                key={s}
                role="option"
                aria-selected={idx === activeIdx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(s);
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`flex items-center px-3 py-2 text-sm cursor-pointer transition-colors ${
                  idx === activeIdx
                    ? "bg-surface-2 text-base-fg"
                    : "text-muted-fg hover:bg-surface-2 hover:text-base-fg"
                }`}
              >
                <span className="text-subtle-fg">{local}</span>
                <span className="text-base-fg">{domain}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
