"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const STAGES = [
  { title: "Receiving content",       desc: "Your content is securely received." },
  { title: "Gathering context",       desc: "Looking up entities, sources, and recent reporting." },
  { title: "Cross-checking the call", desc: "Comparing model output against the live evidence." },
  { title: "Calibrating verdict",     desc: "Assigning a confidence score and explanation." },
];

export default function VerificationPage() {
  const [progress, setProgress] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 1;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const timer = setTimeout(() => router.push("/verificationResult"), 600);
      return () => clearTimeout(timer);
    }
  }, [progress, router]);

  const currentStage = Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length));

  return (
    <div className="container-page py-20 max-w-xl">
      <div className="card card-padded">
        <p className="eyebrow">Working</p>
        <h1
          className="mt-3 font-serif text-3xl sm:text-4xl tracking-tight leading-tight"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Verifying your content.
        </h1>
        <p className="mt-3 text-muted-fg">
          This usually takes a few seconds. We&rsquo;ll redirect you when the
          verdict is ready.
        </p>

        <div className="mt-8">
          <div className="flex items-center justify-between text-xs text-subtle-fg mb-2 tabular-nums">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div
            className="h-1 rounded-full overflow-hidden"
            style={{ background: "var(--surface-2)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${progress}%`, background: "var(--accent)" }}
            />
          </div>
        </div>

        <ol className="mt-8 space-y-4">
          {STAGES.map((stage, i) => {
            const done = i < currentStage;
            const active = i === currentStage;
            return (
              <li key={stage.title} className="flex items-start gap-4">
                <span
                  className={`font-serif text-base leading-none tabular-nums w-6 shrink-0 ${
                    done || active ? "text-base-fg" : "text-subtle-fg"
                  }`}
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="border-l border-default pl-4">
                  <p
                    className={`text-sm font-medium ${
                      done || active ? "text-base-fg" : "text-subtle-fg"
                    }`}
                  >
                    {stage.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-fg leading-relaxed">
                    {stage.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
