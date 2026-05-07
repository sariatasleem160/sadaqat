import ChatWidget from "../../components/ChatWidget";
import Link from "next/link";
import { ArrowUpRight, FileCheck2, MessageSquareText } from "lucide-react";

export const metadata = {
  title: "Assistant — Sadaqat",
};

export default function ChatPage() {
  return (
    <div className="container-page py-10 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Intro */}
        <section className="lg:col-span-5 space-y-6">
          <div>
            <p className="eyebrow">Assistant</p>
            <h1
              className="mt-3 font-serif text-4xl sm:text-5xl tracking-tight leading-tight"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              The Sadaqat
              <br />
              <span className="italic text-muted-fg">explainer.</span>
            </h1>
            <p className="mt-4 text-muted-fg leading-relaxed">
              Get plain-language guidance before you verify, or a deeper read
              after you have a result. The assistant only uses what we actually
              found — no invented evidence.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/upload/content" className="btn btn-primary btn-sm">
              <MessageSquareText className="h-3.5 w-3.5" />
              Upload to verify
            </Link>
            <Link href="/verificationResult" className="btn btn-secondary btn-sm">
              <FileCheck2 className="h-3.5 w-3.5" />
              View latest result
            </Link>
          </div>

          <div className="card card-padded">
            <p className="eyebrow">How to ask</p>
            <ul className="mt-4 space-y-3 text-sm text-muted-fg">
              <li>
                <span className="text-base-fg font-medium">Guide mode</span> —
                ask &ldquo;How do I upload a clip?&rdquo; or &ldquo;What
                formats do you support?&rdquo;
              </li>
              <li>
                <span className="text-base-fg font-medium">Explainer mode</span>{" "}
                — after a verdict, ask &ldquo;Why was this fake?&rdquo; or
                &ldquo;Which sources contradict it?&rdquo;
              </li>
            </ul>
          </div>
        </section>

        {/* Chat */}
        <section className="lg:col-span-7">
          <div className="h-[75vh] min-h-[560px]">
            <ChatWidget variant="embedded" />
          </div>
        </section>
      </div>
    </div>
  );
}
