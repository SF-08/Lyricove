const AUTHORIZE_URL = 'https://appleid.apple.com/auth/authorize';
const TOKEN_URL = 'https://appleid.apple.com/auth/token';
const STATE_KEY = 'apple_oauth_state';
const VERIFIER_KEY = 'apple_code_verifier';

export interface AppleProviderOptions {
  clientId: string;
  redirectUri: string;
  scopes?: string[];
}

export interface AppleTokens {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token: string;
}

function randomString(byteCount: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteCount));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function createCodeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const binary = Array.from(new Uint8Array(digest), (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Starts Apple's Authorization Code flow with PKCE. */
export class AppleProvider {
  private readonly scopes: string[];

  constructor(private readonly options: AppleProviderOptions) {
    this.scopes = options.scopes ?? ['name', 'email'];
  }

  async connect(): Promise<void> {
    if (typeof window === 'undefined') {
      throw new Error('Apple connection must be started in a browser.');
    }
    
    const state = randomString(16);
    const verifier = randomString(32);
    sessionStorage.setItem(STATE_KEY, state);
    sessionStorage.setItem(VERIFIER_KEY, verifier);

    const query = new URLSearchParams({
        client_id: this.options.clientId,
        response_type: 'code',
        redirect_uri: this.options.redirectUri,
        scope: this.scopes.join(' '),
        state,
        code_challenge_method: 'S256',
        code_challenge: await createCodeChallenge(verifier),
    });
    
    window.location.assign(`${AUTHORIZE_URL}?${query.toString()}`);
  }

    async handleCallback(url?: string | URL): Promise<AppleTokens> {
    if (typeof window === 'undefined') {
      throw new Error('Apple callback must be handled in a browser.');
    }

    const currentUrl = url ? new URL(url.toString()) : new URL(window.location.href);
    const code = currentUrl.searchParams.get('code');
    const state = currentUrl.searchParams.get('state');

    if (!code || !state) {
      throw new Error('Missing code or state in the callback URL.');
    }

    const storedState = sessionStorage.getItem(STATE_KEY);
    const verifier = sessionStorage.getItem(VERIFIER_KEY);

    if (state !== storedState) {
      throw new Error('Invalid state parameter.');
    }

    if (!verifier) {
      throw new Error('Missing code verifier.');
    }

    const body = new URLSearchParams({
      client_id: this.options.clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: this.options.redirectUri,
      code_verifier: verifier,
    });

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new Error(`Failed to exchange code for tokens: ${response.statusText}`);
    }

    const tokens: AppleTokens = await response.json();
    return tokens;
  }
}
