Lyricove — Project Overview

Tagline: Live lyrics, always in view.

Project: Lyricove
Type: Real-time music lyrics widget application
Platforms: Web, iOS, Android and desktop (planned)
Language: TypeScript / TSX

1. Project Vision

Lyricove is an application that displays song lyrics in real time while users listen to music.

The goal is to make lyrics accessible through beautiful, minimal widgets on mobile devices and desktops.

Core experience:

Display currently playing song lyrics.
Synchronise lyrics with playback.
Highlight lyrics as the song progresses.
Support multiple music providers where permitted.
Provide customisable widgets.
Offer a clean, modern interface.
2. Branding

App name: Lyricove

Short description: Live lyrics, always in view.

Longer description:

Lyricove brings your favourite song lyrics to life, displaying them in real time through beautiful, always-accessible widgets on mobile and desktop.

Tagline: Every word. Every beat. Right there.

The name is a working brand choice. Trademark, domain and app-store availability still need checking.

3. Technology Stack
Web application
Next.js
React
TypeScript
TSX
Mobile application
React Native
TypeScript
TSX
Xcode for iOS development
Android Studio for Android development
Native functionality
Swift / WidgetKit for iOS home-screen widgets.
Kotlin / Android App Widgets for Android home-screen widgets.
Potential backend
Next.js API routes or a separate backend.
Supabase or PostgreSQL for database functionality.
Authentication system for user accounts.
Development tools
Visual Studio Code
Git and GitHub
Apple iOS Simulator
Android Emulator

Architecture decision: React Native without Expo is an option for maximum direct native control. Expo is not mandatory, but can also support native integrations.

4. Repository Structure

Recommended monorepo structure:

text
lyricove/
│
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       └── styles/
│   │
│   └── mobile/
│       ├── app/
│       │   ├── (tabs)/
│       │   │   ├── index.tsx
│       │   │   ├── library.tsx
│       │   │   └── settings.tsx
│       │   ├── _layout.tsx
│       │   └── player.tsx
│       │
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── assets/
│       └── app.json
│
├── packages/
│   ├── shared/
│   │   ├── types/
│   │   └── utils/
│   │
│   └── api/
│
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
└── README.md

5. Music Provider Integrations

Lyricove should have a provider-independent architecture.

The application should separate music detection, lyrics retrieval and widget rendering.

Proposed architecture
Music provider identifies the currently playing track.
Provider service retrieves available track and playback information.
Lyrics service identifies matching timestamped lyrics.
Synchronisation engine determines which lyric should be displayed.
Widget engine renders the lyrics.
Potential music providers

Spotify

Official Spotify Web API.
OAuth authentication.
Current track information where permitted.
Playback information where permitted.

Important: Spotify has restrictions on synchronising its sound recordings with lyrics or other visual media. Written clarification or permission is needed before implementing this core feature.

Apple Music

Apple MusicKit.
User authorisation.
Music catalogue access.
Playback information where supported.

The intended synchronised-lyrics functionality must be checked against Apple's applicable terms.

Provider architecture
text
src/
├── services/
│   ├── providers/
│   │   ├── provider-interface.ts
│   │   ├── spotify-provider.ts
│   │   ├── apple-music-provider.ts
│   │   └── local-audio-provider.ts
│   │
│   ├── lyrics/
│   │   ├── lyrics-service.ts
│   │   ├── lyrics-matcher.ts
│   │   └── lyrics-sync.ts
│   │
│   └── auth/
│       └── oauth-service.ts


Each provider should implement a common interface.

Example track structure:

ts
export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  position: number;
}

6. Lyrics Engine

The lyrics engine is one of the most important parts of Lyricove.

It should support:

Timestamped lyrics.
LRC format.
Line-by-line synchronisation.
Song and artist matching.
Playback position tracking.
Potential future translations.

Lyrics must come from appropriately licensed sources. Music API access does not automatically grant permission to reproduce song lyrics.

7. Widget System

Lyricove's main selling point is its widget functionality.

iOS
Native WidgetKit integration using Swift.
Display current lyrics.
Update widgets using supported platform refresh mechanisms.
Android
Native Android App Widgets using Kotlin.
Display current lyrics.
Update widgets using supported platform refresh mechanisms.
Desktop
Desktop widget or overlay.
Potential Electron or Tauri integration.
Customisable appearance and positioning.

Note: Native widgets have platform refresh limitations. Truly continuous, word-by-word updates may require an active app or other supported native functionality.

8. GitHub Repository Configuration
.gitignore
gitignore
# Dependencies
node_modules/
.pnp
.pnp.*
.yarn/*

# Next.js
.next/
out/

# Production builds
build/
dist/

# Environment variables
.env
.env.*
!.env.example

# Logs
*.log
npm-debug.log*
yarn-debug.log*
pnpm-debug.log*

# Testing
coverage/
.nyc_output/

# TypeScript
*.tsbuildinfo
next-env.d.ts

# Deployment
.vercel/
.netlify/

# IDEs
.idea/
.vscode/*
!.vscode/extensions.json

# Operating systems
.DS_Store
Thumbs.db

# Temporary files
*.tmp
*.temp
.cache/

License

Initial recommendation: Proprietary / All Rights Reserved.

text
Copyright (c) 2026 Lyricove. All rights reserved.

This repository and its contents are proprietary.

No part of this software may be copied, modified,
distributed, sublicensed, or used without prior
written permission from the copyright owner.

9. Development Roadmap
Phase 1 — Foundation
Set up GitHub repository.
Configure Next.js and React.
Configure React Native.
Establish shared TypeScript types.
Create initial application design.
Phase 2 — Core functionality
Build lyrics interface.
Develop lyrics retrieval service.
Implement timestamped lyrics.
Create synchronisation engine.
Build music provider abstraction.
Phase 3 — Integrations
Investigate permitted music provider integrations.
Implement account authentication.
Connect supported music providers.
Test track identification and playback synchronisation.
Secure necessary lyrics licensing.
Phase 4 — Widgets
Develop iOS WidgetKit integration.
Develop Android App Widget integration.
Create desktop widget experience.
Implement widget customisation.
Phase 5 — Launch preparation
Test on real iOS devices.
Test on Android devices.
Improve performance.
Complete privacy and security checks.
Prepare app-store releases.
10. Important Technical Considerations
Keep music provider integrations separate.
Never expose API secrets in frontend code.
Store authentication tokens securely.
Use .env.example for placeholder environment variables.
Check music provider developer terms before implementation.
Obtain appropriate lyrics display and distribution licences.
Do not assume a web browser can detect all device audio.
Keep native widget functionality separate from shared React Native components.
11. Current Project Decisions
Area	Decision
Product name	Lyricove
Tagline	Live lyrics, always in view
Web framework	Next.js
Mobile framework	React Native
Language	TypeScript / TSX
iOS development	Xcode
Android development	Android Studio
Mobile widgets	Native integrations
Music architecture	Provider-independent
Lyrics format	Timestamped / LRC
Repository	GitHub
Licensing	Proprietary

Project status: Planning and architecture stage.

Overall goal: Build Lyricove into a polished, cross-platform real-time lyrics companion for music listeners.