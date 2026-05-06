"use client";

import MotionProvider, { m } from "../../components/MotionProvider";
import { useRouter } from "next/navigation";
import {
  DocumentTextIcon,
  PhotoIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";

const cardHover = {
  rest: { scale: 1, boxShadow: "0px 0px 0px rgba(0,0,0,0)" },
  hover: {
    scale: 1.04,
    boxShadow: "0px 10px 25px rgba(0,0,0,0.12)",
    transition: { duration: 0.12 },
  },
};

export default function ContentTypePage() {
  const router = useRouter();

  const items = [
    {
      type: "image",
      label: "Image",
      desc: "Photos, graphics, and visuals.",
      icon: PhotoIcon,
    },
    {
      type: "video",
      label: "Video",
      desc: "Clips, documentaries, animations.",
      icon: VideoCameraIcon,
    },
    {
      type: "text",
      label: "Text",
      desc: "Documents, articles, written content.",
      icon: DocumentTextIcon,
    },
  ];

  return (
    <MotionProvider>
      <main className="min-h-screen bg-transparent">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
          <m.h1
          initial={{ opacity: 0, y: -18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[color:var(--glass-text)]"
          >
            Content Type
          </m.h1>
        <p className="mt-2 text-sm text-[color:var(--glass-muted)]">
          Choose what you want to verify. You’ll upload it on the next screen.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {items.map(({ type, label, desc, icon: Icon }) => (
            <m.button
              key={type}
              type="button"
              variants={cardHover}
              initial="rest"
              whileHover="hover"
              whileTap="hover"
              onClick={() => router.push(`/upload/content/${type}`)}
              className={`glass rounded-2xl p-5 sm:p-6 text-left border border-[color:var(--glass-border)] transition
                ${type === "text" ? "sm:col-span-2" : ""}`}
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-xl border border-[color:var(--field-border)] bg-[color:var(--field-bg)] p-3">
                  <m.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Icon className="h-7 w-7 text-sky-500" />
                  </m.div>
                </div>
                <div className="min-w-0">
                  <div className="text-base sm:text-lg font-semibold text-[color:var(--glass-text)]">
                    {label}
                  </div>
                  <div className="mt-1 text-sm text-[color:var(--glass-muted)]">
                    {desc}
                  </div>
                  <div className="mt-4 text-sm font-semibold text-sky-600">
                    Continue →
                  </div>
                </div>
              </div>
            </m.button>
          ))}
        </div>
      </div>
    </main>
    </MotionProvider>
  );
}

