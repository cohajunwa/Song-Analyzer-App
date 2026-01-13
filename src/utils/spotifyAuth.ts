import { generateRandomString, generateCodeChallenge} from './cryptoUtils.ts'

const AUTHORIZATION_ENDPOINT = "https://accounts.spotify.com/authorize";
const SCOPE = "user-top-read";

const CLIENT_ID = import.meta.env.VITE_SPOTIFY_APP_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_APP_REDIRECT_URI;

/**
 * Redirects the user to Spotify's authorization page using PKCE
 * to request authorization. If the user accepts, the OAuth service redirects the user 
 * back to the URL specified in the redirect_uri field
 */
export async function redirectToSpotifyAuthorize(): Promise<void> {
    const codeVerifier = generateRandomString(64);
    const codeChallenge = await generateCodeChallenge(codeVerifier);
    const state = generateRandomString(16);

    // Store both verifier and state for later validation
    window.localStorage.setItem("code_verifier", codeVerifier);
    window.localStorage.setItem("oauth_state", state);

    const authUrl = new URL(AUTHORIZATION_ENDPOINT);
    const params = {
        response_type: "code",
        client_id: CLIENT_ID,
        scope: SCOPE,
        code_challenge_method: "S256",
        code_challenge: codeChallenge,
        redirect_uri: REDIRECT_URI,
        state: state,
    };

    authUrl.search = new URLSearchParams(params).toString();
    console.log(authUrl.toString());
    window.location.href = authUrl.toString();
}
