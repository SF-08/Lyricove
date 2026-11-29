const SPOTIFY_AUTHORIZE_URL = "https://accounts.spotify.com/authorize";
const SPOTIFY_SCOPES = ["user-read-private", "user-read-email"];

export async function GET(request: Request): Promise<Response> {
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
	authorizationUrl.search = new URLSearchParams({
		client_id: clientId,
		response_type: "code",
		redirect_uri: redirectUri,
		scope: SPOTIFY_SCOPES.join(" "),
		state,
	}).toString();

	const response = Response.redirect(authorizationUrl);
	response.headers.append(
		"Set-Cookie",
		`spotify_oauth_state=${encodeURIComponent(state)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
	);
	return response;
}
