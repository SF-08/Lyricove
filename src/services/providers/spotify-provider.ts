const AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const STATE_KEY = "spotify_oauth_state";
const VERIFIER_KEY = "spotify_code_verifier";

export interface SpotifyProviderOptions {
	clientId: string;
	redirectUri: string;
	scopes?: string[];
}

export interface SpotifyTokens {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token?: string;
	scope: string;
}

function randomString(byteCount: number): string {
	const bytes = crypto.getRandomValues(new Uint8Array(byteCount));
	return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function createCodeChallenge(verifier: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
	const binary = Array.from(new Uint8Array(digest), (byte) => String.fromCharCode(byte)).join("");
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Starts Spotify's Authorization Code flow with PKCE. */
export class SpotifyProvider {
	private readonly scopes: string[];

	constructor(private readonly options: SpotifyProviderOptions) {
		this.scopes = options.scopes ?? ["user-read-private", "user-read-email"];
	}

	async connect(): Promise<void> {
		if (typeof window === "undefined") {
			throw new Error("Spotify connection must be started in a browser.");
		}

		const state = randomString(16);
		const verifier = randomString(32);
		sessionStorage.setItem(STATE_KEY, state);
		sessionStorage.setItem(VERIFIER_KEY, verifier);

		const query = new URLSearchParams({
			client_id: this.options.clientId,
			response_type: "code",
			redirect_uri: this.options.redirectUri,
			scope: this.scopes.join(" "),
			state,
			code_challenge_method: "S256",
			code_challenge: await createCodeChallenge(verifier),
		});

		window.location.assign(`${AUTHORIZE_URL}?${query.toString()}`);
	}

	/** Call on the configured redirect page to exchange Spotify's authorization code. */
	async handleCallback(url?: string | URL): Promise<SpotifyTokens> {
		if (typeof window === "undefined") {
			throw new Error("Spotify callback must be handled in a browser.");
		}

		const callback = new URL(url ?? window.location.href);
		const error = callback.searchParams.get("error");
		if (error) throw new Error(`Spotify authorization failed: ${error}`);

		const code = callback.searchParams.get("code");
		const state = callback.searchParams.get("state");
		const expectedState = sessionStorage.getItem(STATE_KEY);
		const verifier = sessionStorage.getItem(VERIFIER_KEY);
		sessionStorage.removeItem(STATE_KEY);
		sessionStorage.removeItem(VERIFIER_KEY);

		if (!code || !state || state !== expectedState || !verifier) {
			throw new Error("Invalid or expired Spotify authorization response.");
		}

		const response = await fetch(TOKEN_URL, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: new URLSearchParams({
				client_id: this.options.clientId,
				grant_type: "authorization_code",
				code,
				redirect_uri: this.options.redirectUri,
				code_verifier: verifier,
			}),
		});

		if (!response.ok) throw new Error(`Spotify token exchange failed (${response.status}).`);
		return (await response.json()) as SpotifyTokens;
	}
}
