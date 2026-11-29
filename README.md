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

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Spotify requires a
loopback IP address for local OAuth redirects; `localhost` is not accepted.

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

For Spotify, add `NEXT_PUBLIC_SPOTIFY_CLIENT_ID` in Vercel's Environment
Variables for each environment you deploy (Production and Preview as needed),
then redeploy. `.env.local` is only for local development and is not deployed.
The app sends Spotify back to the site's root URL (`https://your-domain/`);
register that exact URL in Spotify Dashboard > Settings > Redirect URIs. For
local development, use `http://127.0.0.1:3000/` (not `localhost`, which Spotify
does not accept). The URI is case-sensitive and must match the value sent
during both authorization and token exchange.

The web app uses Next.js, React, and Tailwind CSS v4. Tailwind is loaded from
`src/app/globals.css` through the PostCSS plugin; no `tailwind.config` file is
needed for the default setup. Music-provider, lyrics, and authentication
integrations are not connected yet.
