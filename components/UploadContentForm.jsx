"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  UploadCloud,
} from "lucide-react";

function getTypeMeta(type) {
  if (type === "image") {
    return {
      label: "Image",
      Icon: ImageIcon,
      accept: ".jpg,.jpeg,.png,.gif",
      formats: "jpg, jpeg, png, gif",
    };
  }
  if (type === "video") {
    return {
      label: "Video",
      Icon: VideoIcon,
      accept: ".mp4,.mov,.avi",
      formats: "mp4, mov, avi",
    };
  }
  return {
    label: "Text",
    Icon: FileText,
    accept: ".txt,.doc,.docx,.pdf",
    formats: "txt, doc, docx, pdf",
  };
}

export default function UploadContentForm({ type }) {
  const normalizedType = type === "image" || type === "video" ? type : "text";
  const meta = useMemo(() => getTypeMeta(normalizedType), [normalizedType]);
  const router = useRouter();

  const [file, setFile] = useState(null);
  const [textContent, setTextContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [quota, setQuota] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (normalizedType !== "text") return;
    let cancelled = false;
    fetch("/api/user/quota")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setQuota(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [normalizedType]);

  useEffect(() => {
    setFile(null);
    setTextContent("");
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [normalizedType]);

  useEffect(() => {
    if (!errorMessage) return;
    const t = setTimeout(() => setErrorMessage(""), 4500);
    return () => clearTimeout(t);
  }, [errorMessage]);

  const validateFile = (f) => {
    if (!f) return null;
    const ext = `.${f.name.split(".").pop().toLowerCase()}`;
    const allowed = meta.accept.split(",");
    if (!allowed.includes(ext))
      return `Unsupported file type. Allowed: ${meta.formats}.`;
    if (f.size > 25 * 1024 * 1024) return "File is over 25 MB.";
    return null;
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const err = validateFile(f);
    if (err) {
      setErrorMessage(err);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    const err = validateFile(f);
    if (err) {
      setErrorMessage(err);
      return;
    }
    setFile(f);
  };

  const handleUpload = async () => {
    setErrorMessage("");

    if (normalizedType !== "text") {
      setErrorMessage(
        "Image and video verification aren't live yet. Please use Text for now."
      );
      return;
    }

    let textToVerify = textContent.trim();
    if (!textToVerify && file) {
      if (file.name.endsWith(".txt")) {
        textToVerify = await file.text();
      } else {
        setErrorMessage(
          "For .doc, .docx, and .pdf, paste the text directly below."
        );
        return;
      }
    }

    if (!textToVerify) {
      setErrorMessage("Add a .txt file or paste your text below.");
      return;
    }
    if (textToVerify.length < 20) {
      setErrorMessage("Provide at least 20 characters of text.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToVerify }),
      });
      const data = await res.json();

      if (res.status === 429) {
        setQuota((prev) =>
          prev ? { ...prev, remaining: 0, used: data.limit ?? prev.limit } : prev
        );
        setErrorMessage(data.error || "Daily limit reached.");
        return;
      }
      if (!res.ok) {
        setErrorMessage(data.error || "Verification failed. Please try again.");
        return;
      }

      sessionStorage.setItem("verificationResult", JSON.stringify(data));
      router.push("/verificationResult");
    } catch {
      setErrorMessage("Couldn't reach the verification service.");
    } finally {
      setIsLoading(false);
    }
  };

  const Icon = meta.Icon;
  const canSubmit = (file || (normalizedType === "text" && textContent.trim())) && !isLoading;
  const blocked = normalizedType === "text" && quota?.limit !== null && quota?.remaining === 0;

  return (
    <div className="card card-padded">
      <div className="flex items-start gap-4">
        <span
          className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-default text-base-fg shrink-0"
          style={{ background: "var(--surface-2)" }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight text-base-fg">
            Upload {meta.label}
          </h2>
          <p className="mt-1 text-sm text-muted-fg">
            Add a file{normalizedType === "text" ? " or paste text" : ""} to start verification.
          </p>
        </div>
      </div>

      {/* Drop zone */}
      <label
        htmlFor={`file-input-${normalizedType}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`mt-6 block w-full rounded-lg cursor-pointer transition-colors p-8 text-center border ${
          isDragging
            ? "border-base-fg bg-surface-2"
            : "border-default border-dashed hover:bg-surface-2"
        }`}
        style={{ background: isDragging ? "var(--surface-2)" : undefined }}
      >
        <input
          type="file"
          id={`file-input-${normalizedType}`}
          className="hidden"
          accept={meta.accept}
          onChange={handleFileChange}
          ref={fileInputRef}
        />
        <UploadCloud className="mx-auto h-8 w-8 text-subtle-fg" />
        <p className="mt-3 text-sm font-medium text-base-fg">
          Drag & drop a file, or click to browse
        </p>
        <p className="mt-1 text-xs text-subtle-fg">
          {file ? file.name : `Up to 25 MB · ${meta.formats}`}
        </p>
      </label>

      {/* Text area */}
      {normalizedType === "text" && (
        <div className="mt-5">
          <label htmlFor="text" className="label">
            Or paste your text
          </label>
          <textarea
            id="text"
            className="field"
            rows={6}
            placeholder="Paste an article, post, or claim — at least 20 characters."
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            disabled={isLoading}
          />
          <p className="mt-1.5 text-xs text-subtle-fg text-right tabular-nums">
            {textContent.length} chars
          </p>
        </div>
      )}

      {/* Quota indicator */}
      {normalizedType === "text" && quota && (
        <div className="mt-5">
          {quota.limit === null ? (
            <p className="text-xs text-base-fg flex items-center gap-2">
              <span className="badge-dot bg-success" /> Unlimited verifications on your plan
            </p>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span
                  style={{
                    color:
                      quota.remaining === 0
                        ? "var(--danger)"
                        : quota.remaining <= 2
                        ? "var(--warning)"
                        : "var(--text-muted)",
                  }}
                >
                  {quota.remaining === 0
                    ? "Daily limit reached"
                    : `${quota.remaining} of ${quota.limit} remaining today`}
                </span>
                <span className="text-subtle-fg">Resets at midnight UTC</span>
              </div>
              <div
                className="h-1 rounded-full overflow-hidden"
                style={{ background: "var(--surface-2)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((quota.used / quota.limit) * 100))}%`,
                    background:
                      quota.remaining === 0
                        ? "var(--danger)"
                        : quota.remaining <= 2
                        ? "var(--warning)"
                        : "var(--accent)",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action area */}
      {blocked ? (
        <div
          className="mt-6 rounded-md p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          style={{ background: "var(--danger-soft)" }}
        >
          <AlertTriangle className="h-5 w-5 shrink-0" style={{ color: "var(--danger)" }} />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: "var(--danger)" }}>
              Daily limit reached
            </p>
            <p className="text-xs text-muted-fg mt-1">
              You&rsquo;ve used all {quota.limit} free verifications for today. The limit
              resets automatically at midnight UTC.
            </p>
          </div>
          <Link href="/pricing" className="btn btn-primary btn-sm shrink-0">
            Upgrade plan <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleUpload}
          disabled={!canSubmit}
          className="mt-6 btn btn-primary btn-lg w-full justify-center"
        >
          {isLoading ? "Verifying…" : "Verify now"}
        </button>
      )}

      {/* Inline error */}
      {errorMessage && (
        <div
          className="mt-4 flex items-start gap-2 rounded-md p-3 text-sm"
          style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
        >
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <p>{errorMessage}</p>
        </div>
      )}

      <p className="mt-4 text-xs text-subtle-fg">
        Max file size 25 MB. Supported formats: {meta.formats}.
      </p>
    </div>
  );
}
