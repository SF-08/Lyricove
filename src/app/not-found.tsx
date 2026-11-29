export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
      <div className="text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-300">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold">Page not found</h1>
        <a
          href="/"
          className="mt-6 inline-block text-sm text-violet-300 underline underline-offset-4"
        >
          Return home
        </a>
      </div>
    </main>
  );
}