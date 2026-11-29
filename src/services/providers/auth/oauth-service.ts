export interface SpotifyOAuthConfig {
  clientId: string;
  redirectUri: string;
  scopes: readonly string[];
}

export interface SpotifyOAuthStart {
  authorizationUrl: string;
  state: string;
  codeVerifier: string;
}

export interface SpotifyTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  tokenType: string;
  scope?: string;
}

const AUTH_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";

const randomBytes = (length: number): Uint8Array => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
};

const base64Url = (bytes: Uint8Array): string => {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
};

export const generateOAuthState = (): string => base64Url(randomBytes(32));

export const createCodeVerifier = (): string => base64Url(randomBytes(32));

export const createCodeChallenge = async (verifier: string): Promise<string> => {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) {
    throw new Error("Invalid PKCE code verifier");
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
};

export class SpotifyOAuthService {
  constructor(private readonly config: SpotifyOAuthConfig) {
    if (!config.clientId || !config.redirectUri) {
      throw new Error("Spotify OAuth clientId and redirectUri are required");
    }
  }

  async start(state = generateOAuthState(), verifier = createCodeVerifier()): Promise<SpotifyOAuthStart> {
    const challenge = await createCodeChallenge(verifier);
    const url = new URL(AUTH_URL);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", this.config.clientId);
    url.searchParams.set("redirect_uri", this.config.redirectUri);
    url.searchParams.set("code_challenge_method", "S256");
    url.searchParams.set("code_challenge", challenge);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", this.config.scopes.join(" "));

    const authorizationUrl = url.toString();
    if (typeof window !== "undefined") {
      window.location.assign(authorizationUrl);
    }

    return { authorizationUrl, state, codeVerifier: verifier };
  }

  async exchangeCode(code: string, codeVerifier: string): Promise<SpotifyTokens> {
    if (!code || !codeVerifier) throw new Error("Authorization code and PKCE verifier are required");

    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: this.config.redirectUri,
      client_id: this.config.clientId,
      code_verifier: codeVerifier,
    });

    return this.requestTokens(body);
  }

  async refresh(refreshToken: string): Promise<SpotifyTokens> {
    if (!refreshToken) throw new Error("A refresh token is required");

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: this.config.clientId,
    });

    return this.requestTokens(body);
  }

  private async requestTokens(body: URLSearchParams): Promise<SpotifyTokens> {
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    if (!response.ok) {
      let detail = "Spotify token request failed";
      try {
        const data = (await response.json()) as { error_description?: string; error?: string };
        detail = data.error_description || data.error || detail;
      } catch {
        // Keep the generic message when Spotify returns no JSON body.
      }
      throw new Error(detail);
    }

    const data = (await response.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
      token_type: string;
      scope?: string;
    };

    if (!data.access_token) throw new Error("Spotify returned no access token");

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      tokenType: data.token_type,
      scope: data.scope,
    };
  }
}

export const validateOAuthState = (returnedState: string | null, expectedState: string): boolean =>
  typeof returnedState === "string" && typeof expectedState === "string" && returnedState === expectedState;


export interface AppleOAuthConfig {
  clientId: string;
  redirectUri: string;
  scopes: readonly string[];
}

export interface AppleOAuthStart {
  authorizationUrl: string;
  state: string;
  codeVerifier: string;
}

export interface AppleTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  tokenType: string;
  idToken: string;
}

const APPLE_AUTH_URL = "https://appleid.apple.com/auth/authorize";
const APPLE_TOKEN_URL = "https://appleid.apple.com/auth/token";

export class AppleOAuthService {
  constructor(private readonly config: AppleOAuthConfig) {
    if (!config.clientId || !config.redirectUri) {
      throw new Error("Apple OAuth clientId and redirectUri are required");
    }
  }

  async start(state = generateOAuthState(), verifier = createCodeVerifier()): Promise<AppleOAuthStart> {
    const challenge = await createCodeChallenge(verifier);
    const url = new URL(APPLE_AUTH_URL);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("response_mode", "form_post");
    url.searchParams.set("client_id", this.config.clientId);
    url.searchParams.set("redirect_uri", this.config.redirectUri);
    url.searchParams.set("code_challenge_method", "S256");
    url.searchParams.set("code_challenge", challenge);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", this.config.scopes.join(" "));

    return { authorizationUrl: url.toString(), state, codeVerifier: verifier };
  }

  async exchangeCode(code: string, codeVerifier: string): Promise<AppleTokens> {
    if (!code || !codeVerifier) throw new Error("Authorization code and PKCE verifier are required");

    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: this.config.redirectUri,
      client_id: this.config.clientId,
      code_verifier: codeVerifier,
    });

    return this.requestTokens(body);
  }

  async refresh(refreshToken: string): Promise<AppleTokens> {
    if (!refreshToken) throw new Error("A refresh token is required");

    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: this.config.clientId,
    });

    return this.requestTokens(body);
  }

  private async requestTokens(body: URLSearchParams): Promise<AppleTokens> {
    const response = await fetch(APPLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    if (!response.ok) {
      let detail = "Apple token request failed";
      try {
        const data = (await response.json()) as { error_description?: string; error?: string };
        detail = data.error_description || data.error || detail;
      } catch {
        // Keep the generic message when Apple returns no JSON body.
      }
      throw new Error(detail);
    }

    const data = (await response.json()) as {
      access_token: string;
      refresh_token?: string;
      expires_in: number;
      token_type: string;
      id_token: string;
    };

    if (!data.access_token) throw new Error("Apple returned no access token");
    if (!data.id_token) throw new Error("Apple returned no ID token");

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresIn: data.expires_in,
      tokenType: data.token_type,
      idToken: data.id_token,
    };
  }
}

