# Lyricove
Lyricove — Live lyrics, always in view.
# Lyricove

Live lyrics, always in view.

## Development

Requires Node.js 20.9 or newer and npm.

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```sh
npm run typecheck
npm run build
```

## Deploying to Vercel

Import the repository with the **Next.js** framework preset and set the
**Root Directory** to `.` (the repository root), where `package.json` lives.
Do not set it to `src`; `src/app` is the Next.js app directory, not a separate
project. Leave the build and output settings at their Next.js defaults.

The web app uses Next.js, React, and Tailwind CSS v4. Tailwind is loaded from
`src/app/globals.css` through the PostCSS plugin; no `tailwind.config` file is
needed for the default setup. Music-provider, lyrics, and authentication
integrations are not connected yet.
