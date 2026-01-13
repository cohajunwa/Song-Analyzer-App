import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/**
 * Handles redirect callback from Spotify authorization.
 * Extracts authorization code and state from the callback URL and exchange code
 * for tokens via backend
 */
function SpotifyCallback() {
    const navigate = useNavigate();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('Completing Spotify authentication...');
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;
        const completeAuth = async () => {
            const urlParams = new URLSearchParams(window.location.search);
            const code = urlParams.get('code');
            const returnedState = urlParams.get('state');
            const error = urlParams.get('error');
            
            const storedState = window.localStorage.getItem('oauth_state');
            const codeVerifier = window.localStorage.getItem('code_verifier');

            // Check for Spotify errors
            if (error) {
                setStatus('error');
                console.error(`Spotify authentication failed: ${error}`);
                setMessage('Error occurred during authentication. Please try again.');
                return;
            }

            // Validate state parameter for CSRF protection
            if (!returnedState || returnedState !== storedState) {
                setStatus('error');
                console.error('Invalid state parameter. Possible CSRF attack detected.');
                setMessage('Error occurred during authentication. Please try again.');
                return;
            }

            // Validate required parameters
            if (!code || !codeVerifier) {
                setStatus('error');
                console.error('Missing authorization code or verifier.');
                setMessage('Error occurred during authentication. Please try again.');
                return;
            }

            if (!API_BASE_URL) {
                setStatus('error');
                console.error('API configuration missing.');
                setMessage('Error occurred during authentication. Please try again.');
                return;
            }

            try {
                // Exchange code for tokens via backend
                const response = await fetch(`${API_BASE_URL}/auth/spotify/callback`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, code_verifier: codeVerifier }),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(errorText || `Token exchange failed: ${response.status}`);
                }

                const tokens = await response.json();

                // Clean up stored PKCE parameters
                window.localStorage.removeItem('code_verifier');
                window.localStorage.removeItem('oauth_state');

                // Store tokens
                window.localStorage.setItem('spotify_access_token', tokens.access_token);
                window.localStorage.setItem('spotify_refresh_token', tokens.refresh_token);
                window.localStorage.setItem('token_expires_at', 
                    String(Date.now() + tokens.expires_in * 1000)
                );

                setStatus('success');
                setMessage('Successfully authenticated! Redirecting...');
                setTimeout(() => navigate('/', { replace: true }), 1500);
            } catch (error) {
                setStatus('error');
                console.error(
                    error instanceof Error 
                        ? error.message 
                        : 'An unexpected error occurred during authentication.'
                );
                setMessage('Error occurred during authentication. Please try again.');
            }
        };

        void completeAuth();
    }, []); // Run only once on mount

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                textAlign: 'center',
                px: 2,
            }}
        >
            {status === 'loading' && <CircularProgress color="secondary" />}
            <Typography variant="h5" component="h2">
                {message}
            </Typography>
            {status === 'error' && (
                <Button 
                    variant="contained" 
                    onClick={() => navigate('/', { replace: true })}
                    sx={{ mt: 2 }}
                >
                    Back to Home
                </Button>
            )}
        </Box>
    );
}

export default SpotifyCallback;
