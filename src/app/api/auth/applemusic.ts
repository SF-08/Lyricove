const APPLE_AUTH_URL = "https://appleid.apple.com/auth/authorize";
const APPLE_SCOPES = ["name", "email"];

export async function GET(request: Request): Promise<Response> {
    const clientId = process.env.APPLE_CLIENT_ID;
    const redirectUri = process.env.APPLE_REDIRECT_URI;

    if (!clientId || !redirectUri) {
        return Response.json(
            { error: "Apple Music OAuth is not configured." },
            { status: 500 },
        );
    }

    const state = crypto.randomUUID();
    const authorizationUrl = new URL(APPLE_AUTH_URL);
    authorizationUrl.search = new URLSearchParams({
        client_id: clientId,
        response_type: "code",
        redirect_uri: redirectUri,
        scope: APPLE_SCOPES.join(" "),
        state,
    }).toString();

    const response = Response.redirect(authorizationUrl);
    response.headers.append(
        "Set-Cookie",
        `apple_oauth_state=${encodeURIComponent(state)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
    );
    return response;
}

