Lyricove

<p align="center">
<strong>Live lyrics, always in view.</strong>
<br />
A modern, cross-platform lyrics companion that brings your music to life.
</p>

<p align="center">
<img src="https://img.shields.io/badge/Status-In%20Development-orange?style=flat-square" alt="Status: In Development" />
<img src="https://img.shields.io/badge/TypeScript-Ready-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Platform-Cross--Platform-blueviolet?style=flat-square" alt="Cross Platform" />
<img src="https://img.shields.io/badge/License-Proprietary-red?style=flat-square" alt="Proprietary License" />
</p>

About

Lyricove is a cross-platform music lyrics application designed to display song lyrics in real time while you listen.

Whether you're using a desktop or mobile device, Lyricove aims to keep your favourite lyrics accessible through beautiful, minimal and customisable widgets.

Every word. Every beat. Right there.

Features
Features are planned and subject to provider capabilities and platform limitations.
🎵 Live Lyrics — Follow song lyrics as music plays.
✨ Real-Time Synchronisation — Highlight lyrics according to playback position.
📱 Mobile Widgets — Keep lyrics accessible from your home screen.
🖥️ Desktop Widgets — Display lyrics directly on your desktop.
🎨 Customisation — Personalise the appearance of your lyrics.
🔌 Music Integrations — Designed for multiple music provider integrations.
🌙 Modern Interface — Clean, minimal and intuitive design.
Platforms
Platform	Technology	Status
Web	Next.js / React	Planned
iOS	React Native	Planned
Android	React Native	Planned
iOS Widgets	Swift / WidgetKit	Planned
Android Widgets	Kotlin	Planned
Desktop	To be determined	Planned
Technology Stack
Frontend
Next.js
React
React Native
TypeScript
Native Development
Xcode
Android Studio
Swift / WidgetKit
Kotlin / Android App Widgets
Backend & Infrastructure
Supabase / PostgreSQL (under consideration)
Next.js API routes or a dedicated backend
OAuth authentication
Git and GitHub
Architecture

Lyricove is designed around three independent systems.


## System Architecture

```mermaid
flowchart TD
    A["Music Providers"] --> B["Provider Service"]
    B --> C["Track Detection"]
    C --> D["Lyrics Service"]
    D --> E["Lyrics Synchronisation"]
    E --> F["Widget Engine"]

    F --> G["Mobile"]
    F --> H["Desktop"]
    F --> I["Web"]
```

### Music Providers
Responsible for identifying currently playing tracks and retrieving playback information where permitted.

### Lyrics Engine
Responsible for matching songs with timestamped lyrics and synchronising them with playback.

### Widget Engine
Responsible for displaying lyrics across supported platforms.




## Project Structure

The project uses a structured repository layout, separating application routes, reusable components, services, hooks, shared utilities and configuration.

```text
Lyricove/
│
├── public/
│   ├── images/
│   │   └── og-image.png
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── logo-dark.svg
│   ├── logo-light.svg
│   └── logo.svg
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── settings/
│   │   ├── error.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── lyrics/
│   │   ├── music/
│   │   └── ui/
│   │
│   ├── config/
│   │   └── site.ts
│   │
│   ├── hooks/
│   │   ├── use-current-track.ts
│   │   ├── use-lyrics.ts
│   │   ├── use-playback.ts
│   │   └── use-settings.ts
│   │
│   ├── lib/
│   │   ├── api.ts
│   │   ├── constants.ts
│   │   ├── format-time.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   │   └── providers/
│   │       ├── auth/
│   │       ├── lyrics/
│   │       │   ├── lyrics-matcher.ts
│   │       │   ├── lyrics-service.ts
│   │       │   └── lyrics-sync.ts
│   │       ├── apple-provider.ts
│   │       ├── local-audio-provider.ts
│   │       ├── provider-interface.ts
│   │       └── spotify-provider.ts
│   │
│   ├── styles/
│   │   └── animations.css
│   │
│   └── types/
│       ├── lyrics.ts
│       ├── music.ts
│       ├── settings.ts
│       └── user.ts
│
├── .env.example
├── .gitattributes
├── .gitignore
├── docs.txt
├── LICENSE
├── project-overview.md
└── README.md
```



Development Roadmap
Establish project architecture.
Set up Next.js web application.
Set up React Native mobile application.
Design the Lyricove interface.
Build the lyrics display system.
Implement timestamped lyrics synchronisation.
Develop music provider integrations.
Implement authentication.
Develop iOS widgets.
Develop Android widgets.
Develop desktop experience.
Complete cross-platform testing.
Prepare for public release.
Getting Started

The web app is an early Next.js and React starter. To run it locally, install
Node.js 20.9 or newer, then run `npm install` followed by `npm run dev`.
Tailwind CSS v4 is configured through PostCSS and `src/app/globals.css`.
Music-provider, lyrics, and authentication integrations remain planned and
are not connected yet.

Music & Lyrics Integrations

Music provider integrations will be implemented subject to their respective developer policies, API permissions and commercial-use restrictions.

Lyrics displayed through Lyricove will require appropriate licensing and authorised sources.

Note: Spotify's developer policies restrict synchronising its sound recordings with lyrics or other visual media. Any Spotify integration must be reviewed and appropriately authorised before implementation.

Contributing

Lyricove is currently a proprietary project.

Unauthorised copying, modification, redistribution or commercial use of this repository is not permitted.

License

Copyright © 2026 Lyricove. All rights reserved.

This project is proprietary software. See the LICENSE file for details.

<p align="center">
<strong>Lyricove</strong>
<br />
Every word. Every beat. Right there.
</p>
