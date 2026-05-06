import Link from "next/link";

export default function NewHomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mx-auto mt-10 sm:mt-14 max-w-4xl anim-fade-up">
          <div
            className="anim-float glass hero-pulse rounded-3xl p-6 sm:p-10 pt-12 sm:pt-16 ring-1 ring-slate-900/10 min-h-[65vh] flex items-start"
          >
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="anim-fade-up-d1 text-4xl sm:text-6xl font-extrabold tracking-tight text-[color:var(--glass-text)]">
                Verify content with a{" "}
                <span className="text-gradient">clear, grounded</span>
                <br className="hidden sm:block" /> explanation
              </h1>

              <p className="anim-fade-up-d2 mt-5 text-sm sm:text-base text-[color:var(--glass-muted)]">
                Verdict + confidence + reasons, designed to be understandable and usable.
                No made-up evidence.
              </p>

              <div className="anim-fade-up-d3 mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/getStarted"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500"
                >
                  Get started
                </Link>
                <Link
                  href="/upload/content"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-slate-900/10 bg-white/70 px-6 py-3 text-sm font-semibold text-[color:var(--glass-text)] shadow-sm hover:bg-gray-300"
                >
                  Upload to verify
                </Link>
              </div>

              <div className="anim-pulse-opacity mt-4 text-xs text-[color:var(--glass-muted)]">
                No credit card required.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
