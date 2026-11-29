export default function Dashboard() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100 sm:px-10">
      <div className="mx-auto max-w-4xl">
        <a href="/" className="text-sm text-violet-300 hover:text-violet-200">
          ← Lyricove
        </a>
        <h1 className="mt-10 text-4xl font-semibold tracking-tight">
          Your listening space
        </h1>
        <p className="mt-3 text-slate-400">
          Your dashboard is ready for a music connection.
        </p>
        <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-8">
          <p className="text-sm font-medium text-violet-300">Not connected</p>
          <h2 className="mt-3 text-xl font-medium">Nothing playing yet</h2>
          <p className="mt-2 text-slate-400">
            Music provider integrations are not configured in this preview.
          </p>
        </section>
      </div>
    </main>
  );
}