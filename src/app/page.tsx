"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseSyncedLyrics } from "@/lib/parse-synced-lyrics";

type SpotifyPlayback = {
  is_playing: boolean;
  progress_ms: number | null;
  item: {
    name: string;
    duration_ms: number;
    artists: { name: string }[];
    album: { images: { url: string }[] };
  } | null;
};

type AppleMusicItem = {
  name?: string;
  title?: string;
  artistName?: string;
  artist?: string;
  durationInMillis?: number;
  playbackDuration?: number;
  artwork?: { url?: string };
  attributes?: {
    name?: string;
    artistName?: string;
    durationInMillis?: number;
    artwork?: { url?: string };
  };
};

type AppleMusicInstance = {
  authorize: () => Promise<string>;
  isAuthorized: boolean;
  nowPlayingItem: AppleMusicItem | null;
  playbackState: number;
  currentPlaybackTime: number;
};

type AppleMusicKit = {
  configure: (options: { developerToken: string; app: { name: string; build: string } }) => Promise<unknown>;
  getInstance: () => AppleMusicInstance;
  PlaybackStates?: { playing: number };
};

declare global {
  interface Window {
    MusicKit?: AppleMusicKit;
  }
}

// NEXT_PUBLIC_ variables are embedded into the client bundle at build time.
// Trimming also prevents an accidentally copied trailing space from breaking auth.
const spotifyClientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID?.trim();
const appleDeveloperToken = process.env.NEXT_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN?.trim();
let appleMusicKitPromise: Promise<AppleMusicInstance> | null = null;

function getAppleMusicInstance(developerToken: string): Promise<AppleMusicInstance> {
  if (!appleMusicKitPromise) {
    appleMusicKitPromise = new Promise<AppleMusicInstance>((resolve, reject) => {
      const configure = async () => {
        try {
          const musicKit = window.MusicKit;
          if (!musicKit) throw new Error("MusicKit did not load");
          await musicKit.configure({
            developerToken,
            app: { name: "Lyricove", build: "1.0.0" },
          });
          resolve(musicKit.getInstance());
        } catch (error) {
          reject(error);
        }
      };

      if (window.MusicKit) {
        void configure();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://js-cdn.music.apple.com/musickit/v3/musickit.js";
      script.async = true;
      script.onload = () => void configure();
      script.onerror = () => reject(new Error("Could not load MusicKit"));
      document.head.appendChild(script);
    });
  }
  return appleMusicKitPromise;
}

function encodeBase64Url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export default function Home() {
  const [accessToken, setAccessToken] = useState("");
  const [appleConnected, setAppleConnected] = useState(false);
  const [playback, setPlayback] = useState<SpotifyPlayback | null>(null);
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const lyricsContainerRef = useRef<HTMLDivElement>(null);
  const activeLyricRef = useRef<HTMLParagraphElement>(null);

  const loadPlayback = useCallback(async (token: string) => {
    try {
      const response = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 204) {
        setPlayback(null);
        setPosition(0);
        return;
      }
      if (response.status === 401) {
        setAccessToken("");
        sessionStorage.removeItem("lyricove_spotify_token");
        setMessage("Your Spotify session expired. Please connect again.");
        return;
      }
      if (!response.ok) throw new Error("Unable to load Spotify playback.");
      const data: SpotifyPlayback = await response.json();
      setPlayback(data);
      setPosition(data.progress_ms ?? 0);
    } catch {
      setMessage("Could not load your Spotify playback. Try connecting again.");
    }
  }, []);

  const loadApplePlayback = useCallback((music: AppleMusicInstance) => {
    const item = music.nowPlayingItem;
    if (!item) {
      setPlayback(null);
      setPosition(0);
      return;
    }
    const attributes = item.attributes ?? item;
    const artworkUrl = attributes.artwork?.url?.replace("{w}", "600").replace("{h}", "600");
    setPlayback({
      is_playing: music.playbackState === (window.MusicKit?.PlaybackStates?.playing ?? 2),
      progress_ms: Math.round(music.currentPlaybackTime * 1000),
      item: {
        name: attributes.name ?? item.title ?? item.name ?? "Unknown track",
        duration_ms: attributes.durationInMillis ?? item.durationInMillis ?? Math.round((item.playbackDuration ?? 0) * 1000),
        artists: [{ name: attributes.artistName ?? item.artistName ?? item.artist ?? "Unknown artist" }],
        album: { images: artworkUrl ? [{ url: artworkUrl }] : [] },
      },
    });
    setPosition(Math.round(music.currentPlaybackTime * 1000));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const callbackError = params.get("error");
    if (callbackError) {
      sessionStorage.removeItem("lyricove_spotify_verifier");
      sessionStorage.removeItem("lyricove_spotify_state");
      sessionStorage.removeItem("lyricove_spotify_redirect_uri");
      setMessage(
        callbackError === "access_denied"
          ? "Spotify connection was cancelled."
          : `Spotify authorization failed: ${callbackError}.`,
      );
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }

    const savedToken = sessionStorage.getItem("lyricove_spotify_token");
    if (savedToken) setAccessToken(savedToken);
    if (!code) return;

    const verifier = sessionStorage.getItem("lyricove_spotify_verifier");
    const expectedState = sessionStorage.getItem("lyricove_spotify_state");
    const redirectUri = sessionStorage.getItem("lyricove_spotify_redirect_uri");
    const returnedState = params.get("state");
    window.history.replaceState({}, "", window.location.pathname);
    if (!spotifyClientId) {
      setMessage(
        "Spotify is not configured for this deployment. Add NEXT_PUBLIC_SPOTIFY_CLIENT_ID to the environment for this Vercel environment, then redeploy. For local development, add it to .env.local and restart the dev server.",
      );
      return;
    }
    if (
      !verifier ||
      !expectedState ||
      returnedState !== expectedState ||
      !redirectUri ||
      redirectUri !== `${window.location.origin}/`
    ) {
      sessionStorage.removeItem("lyricove_spotify_verifier");
      sessionStorage.removeItem("lyricove_spotify_state");
      sessionStorage.removeItem("lyricove_spotify_redirect_uri");
      setMessage(
        "Spotify sign-in could not be verified. Please try connecting again from the same site URL.",
      );
      return;
    }

    sessionStorage.removeItem("lyricove_spotify_verifier");
    sessionStorage.removeItem("lyricove_spotify_state");
    sessionStorage.removeItem("lyricove_spotify_redirect_uri");
    void fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: spotifyClientId,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: verifier,
      }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data.error_description ?? data.error ?? "Spotify rejected the token exchange",
          );
        }
        return data as { access_token?: string };
      })
      .then((data) => {
        if (!data.access_token) {
          throw new Error("Spotify did not return an access token");
        }
        sessionStorage.setItem("lyricove_spotify_token", data.access_token);
        setAccessToken(data.access_token);
        setMessage("");
      })
      .catch((error: unknown) => {
        const detail =
          error instanceof Error ? error.message : "Unknown Spotify error";
        setMessage(
          `Spotify could not be connected: ${detail}. Check that the Redirect URI exactly matches this site's URL in Spotify Dashboard.`,
        );
      });
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    void loadPlayback(accessToken);
    const interval = window.setInterval(() => void loadPlayback(accessToken), 8000);
    return () => window.clearInterval(interval);
  }, [accessToken, loadPlayback]);

  useEffect(() => {
    if (!appleConnected || !appleDeveloperToken) return;
    let music: AppleMusicInstance | undefined;
    let interval: number | undefined;
    void getAppleMusicInstance(appleDeveloperToken).then((instance) => {
      music = instance;
      loadApplePlayback(instance);
      interval = window.setInterval(() => loadApplePlayback(instance), 2000);
    }).catch(() => setMessage("Could not load your Apple Music playback. Try connecting again."));
    return () => {
      if (interval !== undefined) window.clearInterval(interval);
      music = undefined;
    };
  }, [appleConnected, loadApplePlayback]);

  useEffect(() => {
    if (!playback?.is_playing) return;
    const interval = window.setInterval(() => {
      setPosition((current) => Math.min(current + 1000, playback.item?.duration_ms ?? current));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [playback]);

  async function connectSpotify() {
    if (!spotifyClientId) {
      setMessage(
        "Spotify is not configured for this deployment. Add NEXT_PUBLIC_SPOTIFY_CLIENT_ID to Vercel's Environment Variables and redeploy. For local development, add it to .env.local and restart the dev server.",
      );
      return;
    }
    const verifier = encodeBase64Url(crypto.getRandomValues(new Uint8Array(64)));
    const challenge = encodeBase64Url(
      new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))),
    );
    const state = encodeBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    const redirectUri = `${window.location.origin}/`;
    sessionStorage.setItem("lyricove_spotify_verifier", verifier);
    sessionStorage.setItem("lyricove_spotify_state", state);
    sessionStorage.setItem("lyricove_spotify_redirect_uri", redirectUri);
    const params = new URLSearchParams({
      client_id: spotifyClientId,
      response_type: "code",
      redirect_uri: redirectUri,
      code_challenge_method: "S256",
      code_challenge: challenge,
      state,
      scope: "user-read-currently-playing user-read-playback-state",
    });
    window.location.assign(`https://accounts.spotify.com/authorize?${params}`);
  }

  async function connectAppleMusic() {
    if (!appleDeveloperToken) {
      setMessage("Apple Music is not configured. Add NEXT_PUBLIC_APPLE_MUSIC_DEVELOPER_TOKEN to .env.local and restart the dev server.");
      return;
    }
    try {
      const music = await getAppleMusicInstance(appleDeveloperToken);
      if (!music.isAuthorized) await music.authorize();
      setAppleConnected(true);
      setMessage("");
      loadApplePlayback(music);
    } catch {
      setMessage("Apple Music could not be connected. Please try again.");
    }
  }

  function disconnectSpotify() {
    sessionStorage.removeItem("lyricove_spotify_token");
    setAccessToken("");
    setPlayback(null);
    setPosition(0);
    setMessage("");
  }

  const track = playback?.item;
  const duration = track?.duration_ms ?? 0;
  const trackName = track?.name ?? "";
  const artistName = track?.artists.map((artist) => artist.name).join(", ") ?? "";
  const syncedLyrics = useMemo(() => parseSyncedLyrics(lyrics), [lyrics]);
  const activeLyricIndex = useMemo(() => {
    let activeIndex = -1;
    for (let index = 0; index < syncedLyrics.length; index += 1) {
      if (syncedLyrics[index].timeMs > position) break;
      activeIndex = index;
    }
    return activeIndex;
  }, [position, syncedLyrics]);

  useEffect(() => {
    const container = lyricsContainerRef.current;
    const activeLine = activeLyricRef.current;
    if (!container || !activeLine) return;

    const containerBounds = container.getBoundingClientRect();
    const lineBounds = activeLine.getBoundingClientRect();
    container.scrollTo({
      top:
        container.scrollTop +
        lineBounds.top -
        containerBounds.top -
        container.clientHeight / 2 +
        lineBounds.height / 2,
      behavior: "smooth",
    });
  }, [activeLyricIndex]);

  useEffect(() => {
    if (!trackName || !artistName) {
      setLyrics("");
      setLyricsLoading(false);
      return;
    }

    const controller = new AbortController();
    const query = new URLSearchParams({ q: `${trackName} ${artistName}` });
    setLyrics("");
    setLyricsLoading(true);

    void fetch(`https://lrclib.net/api/search?${query.toString()}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Lyrics request failed");
        return response.json() as Promise<
          { plainLyrics?: string | null; syncedLyrics?: string | null }[]
        >;
      })
      .then((results) => {
        const match = results.find((result) => result.syncedLyrics || result.plainLyrics);
        setLyrics(match?.syncedLyrics ?? match?.plainLyrics ?? "");
      })
      .catch(() => {
        if (!controller.signal.aborted) setLyrics("");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLyricsLoading(false);
      });

    return () => controller.abort();
  }, [trackName, artistName]);

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  };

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
              Connect a music provider to see what is playing. Timestamped
              lyrics follow playback when available.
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
                <button
                  type="button"
                  onClick={connectAppleMusic}
                  className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-950 transition hover:bg-slate-200"
                >
                  Connect Apple Music
                </button>
                <button
                  type="button"
                  onClick={accessToken ? disconnectSpotify : connectSpotify}
                  className="inline-flex items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-400/20"
                >
                  {accessToken ? "Disconnect Spotify" : "Connect Spotify"}
                </button>
              </div>
              {message && <p role="status" className="mt-4 text-sm text-amber-300">{message}</p>}
            </div>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 shadow-2xl shadow-violet-950/30 sm:p-9">
            <div className="mb-10 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">
                Now playing
              </span>
              <span className="flex items-center gap-2 text-xs text-slate-500">
                <span className="size-2 rounded-full bg-slate-600" />
                {accessToken || appleConnected ? (playback?.is_playing ? "Playing" : "Connected") : "Not connected"}
              </span>
            </div>
            <div className="space-y-5 text-center">
              {track?.album.images[0]?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={track.album.images[0].url} alt="Album cover" className="mx-auto size-40 rounded-2xl object-cover" />
              )}
              <p className="text-xl font-medium text-white">{track?.name ?? "Let the music find you"}</p>
              <p className="text-slate-500">
                {track ? track.artists.map((artist) => artist.name).join(", ") : accessToken || appleConnected ? "Nothing is playing right now." : "Connect Spotify or Apple Music to see what is playing."}
              </p>
              <div className="mx-auto h-px max-w-xs bg-white/10" />
              <div
                ref={lyricsContainerRef}
                aria-label="Song lyrics"
                aria-live="polite"
                className="max-h-64 overflow-y-auto scroll-smooth text-sm leading-7"
              >
                {lyricsLoading ? (
                  <p className="text-slate-400">Searching for lyrics…</p>
                ) : syncedLyrics.length > 0 ? (
                  <div className="space-y-3 py-20 text-center">
                    {syncedLyrics.map((line, index) => (
                      <p
                        key={`${line.timeMs}-${index}`}
                        ref={index === activeLyricIndex ? activeLyricRef : null}
                        aria-current={index === activeLyricIndex ? "true" : undefined}
                        className={
                          index === activeLyricIndex
                            ? "text-lg font-semibold text-violet-200 transition-colors"
                            : index > activeLyricIndex &&
                                index <= activeLyricIndex + 2
                              ? "text-slate-400 transition-colors"
                              : "text-slate-600 transition-colors"
                        }
                      >
                        {line.text}
                      </p>
                    ))}
                  </div>
                ) : lyrics ? (
                  <p className="whitespace-pre-line text-slate-300">{lyrics}</p>
                ) : (
                  <p className="text-slate-400">
                    {track
                      ? "No lyrics found for this track."
                      : "Lyrics will appear here when music is playing."}
                  </p>
                )}
              </div>
              {syncedLyrics.length > 0 && (
                <p className="mt-3 text-xs text-slate-600">
                  Synced to playback · next lines appear below
                </p>
              )}
            </div>
            <div className="mt-10 h-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-violet-400/60" style={{ width: duration ? `${(position / duration) * 100}%` : "0%" }} />
            </div>
            <div className="mt-3 flex justify-between text-xs text-slate-600">
              <span>{track ? formatTime(position) : "--:--"}</span>
              <span>{track ? formatTime(duration) : "--:--"}</span>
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