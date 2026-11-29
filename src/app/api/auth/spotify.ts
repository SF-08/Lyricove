declare const process: {
	env: Record<string, string | undefined>;
};

const SPOTIFY_AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const SPOTIFY_SCOPES = ["user-read-private", "user-read-email"];

export async function GET(request: Request): Promise<Response> {
	// Next.js loads .env.local into process.env for server-side routes.
	const clientId = process.env.SPOTIFY_CLIENT_ID;
	const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

	if (!clientId || !redirectUri) {
		return Response.json(
			{ error: "Spotify OAuth is not configured." },
			{ status: 500 },
		);
	}

	const state = crypto.randomUUID();
	const authorizationUrl = new URL(SPOTIFY_AUTHORIZE_URL);
	authorizationUrl.searchParams.set("client_id", clientId);
	authorizationUrl.searchParams.set("response_type", "code");
	authorizationUrl.searchParams.set("redirect_uri", redirectUri);
	authorizationUrl.searchParams.set("scope", SPOTIFY_SCOPES.join(" "));
	authorizationUrl.searchParams.set("state", state);

	const response = Response.redirect(authorizationUrl);
	response.headers.append(
		"Set-Cookie",
		`spotify_oauth_state=${encodeURIComponent(state)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
	);
	return response;
}
