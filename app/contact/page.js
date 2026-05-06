export default function ContactUsPage() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-violet-300" />
            Contact • VerifyMe
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Contact the VerifyMe team
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/75">
            Send feedback, report an issue, or ask about collaboration.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 glass-dark rounded-2xl p-6 shadow-lg">
            <form className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/80 mb-1">
                  Message
                </label>
                <textarea
                  placeholder="How can we help?"
                  className="w-full h-28 resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-500 active:scale-[0.99]"
              >
                Send message
              </button>
              <p className="text-[11px] text-white/50">
                (Demo form: wire this to an API route when you’re ready.)
              </p>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="glass-dark rounded-2xl p-6 shadow-lg">
              <div className="text-sm font-semibold text-white">Email</div>
              <a
                href="mailto:support@verifyme.com"
                className="mt-1 block text-sm text-violet-200 hover:underline"
              >
                support@sadaqat.com
              </a>
              <div className="mt-4 text-sm font-semibold text-white">Phone</div>
              <div className="mt-1 text-sm text-white/75">+1-800-SADAQAT</div>
            </div>

            <div className="glass-dark rounded-2xl p-6 shadow-lg">
              <div className="text-sm font-semibold text-white">Social</div>
              <a
                href="https://x.com/VerifyMeAI"
                className="mt-1 block text-sm text-violet-200 hover:underline"
              >
                @SADAQATAI
              </a>
              <div className="mt-4 text-xs text-white/60">
                For urgent issues: include screenshots + steps to reproduce.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
