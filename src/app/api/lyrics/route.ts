import { NextRequest, NextResponse } from "next/server";

const LRCLIB_API = "https://lrclib.net/api/get";
const MAX_LYRICS_LENGTH = 100_000;

function errorResponse(message: string, status: number) {
	return NextResponse.json({ error: message }, { status });
}

/** Look up track metadata without redistributing the provider's lyric text. */
export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url);
	const trackName = searchParams.get("track_name")?.trim();
	const artistName = searchParams.get("artist_name")?.trim();

	if (!trackName || !artistName) {
		return errorResponse("track_name and artist_name are required.", 400);
	}
	if (trackName.length > 200 || artistName.length > 200) {
		return errorResponse("Track and artist names must be 200 characters or fewer.", 400);
	}

	const params = new URLSearchParams({ track_name: trackName, artist_name: artistName });

	try {
		const response = await fetch(`${LRCLIB_API}?${params.toString()}`, {
			headers: { Accept: "application/json" },
			cache: "no-store",
			signal: AbortSignal.timeout(8_000),
		});

		if (response.status === 404) {
			return errorResponse("Track not found.", 404);
		}
		if (!response.ok) {
			return errorResponse("Lyrics provider is temporarily unavailable.", 502);
		}

		const track = await response.json();
		return NextResponse.json({
			id: track.id,
			trackName: track.trackName,
			artistName: track.artistName,
			albumName: track.albumName,
			duration: track.duration,
			instrumental: Boolean(track.instrumental),
			syncedLyricsAvailable: Boolean(track.syncedLyrics),
		});
	} catch {
		return errorResponse("Lyrics provider is temporarily unavailable.", 502);
	}
}

/** Validate and return lyrics supplied by the client; nothing is persisted. */
export async function POST(request: NextRequest) {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return errorResponse("Request body must be valid JSON.", 400);
	}

	if (!body || typeof body !== "object") {
		return errorResponse("Request body must be a JSON object.", 400);
	}

	const payload = body as Record<string, unknown>;
	const { trackName, artistName, lyrics } = payload;
	if (
		typeof trackName !== "string" ||
		typeof artistName !== "string" ||
		typeof lyrics !== "string" ||
		!trackName.trim() ||
		!artistName.trim() ||
		!lyrics.trim()
	) {
		return errorResponse("trackName, artistName, and lyrics are required strings.", 400);
	}
	if (
		trackName.length > 200 ||
		artistName.length > 200 ||
		lyrics.length > MAX_LYRICS_LENGTH
	) {
		return errorResponse("One or more fields exceed the allowed length.", 413);
	}

	return NextResponse.json({
		trackName: trackName.trim(),
		artistName: artistName.trim(),
		lyrics,
	});
}
