export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100 sm:px-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col">
        <header className="flex items-center justify-between">
          <a href="/" className="text-xl font-semibold tracking-tight">
            lyricove<span className="text-violet-400">.</span>
          </a>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
            Early preview
          </span>
        </header>

        <section className="grid flex-1 items-center gap-12 py-16 md:grid-cols-[1fr_0.85fr]">
          <div>
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-violet-300">
              Every word. Every beat.
            </p>
            <h1 className="max-w-xl text-5xl font-semibold tracking-tight sm:text-6xl">
              Your music, with the words in view.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
              Lyricove is getting ready to bring live, synchronised lyrics into
              one calm, focused listening space.
            </p>
            <p className="mt-8 text-sm text-slate-500">
              The app shell is ready. Music and lyrics integrations are not
              connected yet.
            </p>

            <div className="mt-10 max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-sm font-medium text-slate-200">
                Connect your music
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose a provider to bring your currently playing music and
                lyrics into Lyricove.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <a
                  href="/services/providers/apple-provider.ts"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
                >
                  Connect Apple Music
                </a>
                <a
                  href="https://accounts.spotify.com/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=YOUR_REDIRECT_URI&scope=user-read-private%20user-read-email&state=YOUR_STATE&code_challenge_method=S256&code_challenge=YOUR_CODE_CHALLENGE"
                  className="inline-flex items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-400/20"
                >
                  Connect Spotify
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-violet-950/30 sm:p-9">
            <div className="mb-10 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">
                Now playing
              </span>
              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="size-2 rounded-full bg-slate-600" />
                Not connected
              </span>
            </div>
            <div className="space-y-5 text-center">
              <p className="text-xl font-medium text-white">
                Let the lyrics find you
              </p>
              <p className="text-slate-500">
                Connect a music provider to get started.
              </p>
              <div className="mx-auto h-px max-w-xs bg-white/10" />
              <p className="text-sm text-slate-600">
                Live lyrics will appear here
              </p>
            </div>
            <div className="mt-10 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/4 rounded-full bg-violet-400/60" />
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-600">
              <span>--:--</span>
              <span>--:--</span>
            </div>
          </div>
        </section>

        <footer className="border-t border-white/10 pt-5 text-sm text-slate-600">
          Lyricove — Live lyrics, always in view.
        </footer>
      </div>
    </main>
  );
}