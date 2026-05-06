"use client";

import { m } from "../app/components/MotionProvider";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DocumentTextIcon,
  PhotoIcon,
  VideoCameraIcon,
} from "@heroicons/react/24/outline";

const fadeInUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

function getTypeMeta(type) {
  if (type === "image") {
    return {
      label: "Image",
      icon: PhotoIcon,
      accept: ".jpg,.jpeg,.png,.gif",
      formats: "jpg, jpeg, png, gif",
    };
  }
  if (type === "video") {
    return {
      label: "Video",
      icon: VideoCameraIcon,
      accept: ".mp4,.mov,.avi",
      formats: "mp4, mov, avi",
    };
  }
  return {
    label: "Text",
    icon: DocumentTextIcon,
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
  const uploadRef = useRef(null);
  const fileInputRef = useRef(null);

  const validateFile = (fileToValidate) => {
    const maxSizeBytes = 25 * 1024 * 1024;
    if (!fileToValidate) return null;

    const validImageTypes = [".jpg", ".jpeg", ".png", ".gif"];
    const validVideoTypes = [".mp4", ".mov", ".avi"];
    const validTextTypes = [".txt", ".doc", ".docx", ".pdf"];

    const fileExtension = `.${fileToValidate.name.split(".").pop().toLowerCase()}`;
    const isValidType =
      (normalizedType === "image" && validImageTypes.includes(fileExtension)) ||
      (normalizedType === "video" && validVideoTypes.includes(fileExtension)) ||
      (normalizedType === "text" && validTextTypes.includes(fileExtension));

    if (!isValidType) {
      return `Invalid file type. Supported formats for ${meta.label.toLowerCase()} are: ${meta.formats}.`;
    }
    if (fileToValidate.size > maxSizeBytes) {
      return "File size exceeds 25MB limit. Please select a smaller file.";
    }
    return null;
  };

  const clearFileInput = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async () => {
    setErrorMessage("");

    if (normalizedType !== "text") {
      setErrorMessage("Image and video verification coming soon. Please use the Text option for now.");
      return;
    }

    let textToVerify = textContent.trim();

    if (!textToVerify && file) {
      if (file.name.endsWith(".txt")) {
        textToVerify = await file.text();
      } else {
        setErrorMessage("For .doc, .docx, and .pdf files please paste the text directly into the text box.");
        return;
      }
    }

    if (!textToVerify) {
      setErrorMessage("Please upload a .txt file or paste your news text below.");
      return;
    }

    if (textToVerify.length < 20) {
      setErrorMessage("Text is too short. Please provide at least 20 characters.");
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

      if (!res.ok) {
        setErrorMessage(data.error || "Verification failed. Please try again.");
        return;
      }

      sessionStorage.setItem("verificationResult", JSON.stringify(data));
      router.push("/verification");
    } catch {
      setErrorMessage("Could not connect to the verification service. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    const validationError = validateFile(selectedFile);
    if (validationError) {
      setErrorMessage(validationError);
      clearFileInput();
      return;
    }
    setFile(selectedFile);
    setErrorMessage("");
  };

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragEnter = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;
    const validationError = validateFile(droppedFile);
    if (validationError) {
      setErrorMessage(validationError);
      clearFileInput();
      return;
    }
    setFile(droppedFile);
    setErrorMessage("");
  };

  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => setErrorMessage(""), 4000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  useEffect(() => {
    clearFileInput();
    setTextContent("");
    setErrorMessage("");
    uploadRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedType]);

  const Icon = meta.icon;
  const canSubmit = (file || (normalizedType === "text" && textContent.trim())) && !isLoading;

  return (
    <m.div
      ref={uploadRef}
      initial="hidden"
      animate="show"
      variants={{
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.14 } },
      }}
      className="w-full"
    >
      <m.div variants={fadeInUp} className="glass rounded-3xl shadow-xl p-5 sm:p-7">
        <div className="flex items-start gap-4">
          <div className="shrink-0 rounded-2xl border border-[color:var(--field-border)] bg-[color:var(--field-bg)] p-3">
            <m.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <Icon className="h-7 w-7 text-sky-500" />
            </m.div>
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[color:var(--glass-text)]">
              Upload {meta.label}
            </h2>
            <p className="mt-1 text-sm text-[color:var(--glass-muted)]">
              Select a file (or paste text) to start verification.
            </p>
          </div>
        </div>

        <m.div variants={fadeInUp} className="mt-6">
          <label htmlFor={`file-input-${normalizedType}`}>
            <m.div
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center w-full h-28 sm:h-36 rounded-2xl cursor-pointer transition relative overflow-hidden border-2 ${
                isDragging
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-dashed border-[color:var(--field-border)] bg-[color:var(--field-bg)] hover:bg-white/10"
              }`}
            >
              <input
                type="file"
                id={`file-input-${normalizedType}`}
                className="hidden"
                accept={meta.accept}
                onChange={handleFileChange}
                ref={fileInputRef}
              />
              <span className="rounded-xl bg-indigo-100/80 px-4 py-2 text-xs sm:text-sm font-semibold text-sky-700 shadow-sm">
                Attach {meta.label}
              </span>
              <p className="mt-2 text-xs sm:text-sm text-[color:var(--glass-muted)]">
                Drag & drop here, or click to browse
              </p>
              <p className="mt-1 text-xs text-[color:var(--glass-muted)] px-3 text-center">
                {file ? file.name : `No ${meta.label.toLowerCase()} selected`}
                {isDragging && " (drop now)"}
              </p>
            </m.div>
          </label>
        </m.div>

        {normalizedType === "text" && (
          <m.div variants={fadeInUp} className="mt-5">
            <textarea
              className="w-full h-28 sm:h-32 p-3 rounded-2xl border border-[color:var(--field-border)] bg-[color:var(--field-bg)] focus:outline-none focus:ring-2 focus:ring-sky-500 text-[color:var(--glass-text)] shadow-sm text-sm sm:text-base"
              placeholder="Or paste your news text here..."
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              disabled={isLoading}
            />
          </m.div>
        )}

        {canSubmit && (
          <m.button
            variants={fadeInUp}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleUpload}
            disabled={isLoading}
            className="w-full mt-5 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white text-sm sm:text-base font-semibold py-3 rounded-2xl transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
            type="button"
          >
            {isLoading ? "Verifying…" : "Verify Now"}
          </m.button>
        )}

        {errorMessage && (
          <m.p
            variants={fadeInUp}
            className="mt-4 text-sm font-semibold text-red-500"
          >
            {errorMessage}
          </m.p>
        )}

        <m.p variants={fadeInUp} className="mt-4 text-xs text-[color:var(--glass-muted)]">
          Max file size 25MB. Supported formats: {meta.formats}.
        </m.p>
      </m.div>
    </m.div>
  );
}
