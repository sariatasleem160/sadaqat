"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import UploadContentForm from "../../../../components/UploadContentForm";

function normalizeType(raw) {
  const t = typeof raw === "string" ? raw.toLowerCase() : "";
  if (t === "image" || t === "video" || t === "text") return t;
  return "text";
}

export default function UploadByTypePage() {
  const params = useParams();
  const type = useMemo(() => normalizeType(params?.type), [params?.type]);

  return (
    <div className="container-page py-10 max-w-3xl">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div>
          <Link
            href="/upload/content"
            className="text-sm text-muted-fg hover:text-base-fg underline-offset-4 hover:underline"
          >
            ← Change type
          </Link>
          <h1
            className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Upload &amp; verify
          </h1>
        </div>
      </div>

      <UploadContentForm type={type} />
    </div>
  );
}
