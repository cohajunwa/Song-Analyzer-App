import httpx
import os

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

load_dotenv()

router = APIRouter()

SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")
REDIRECT_URI = os.getenv("SPOTIFY_REDIRECT_URI")

class TokenRequest(BaseModel):
    code: str
    code_verifier: str

class RefreshTokenRequest(BaseModel):
    refresh_token: str

@router.post("/auth/spotify/callback")
async def spotify_callback(request: TokenRequest):
    """
    Exchange authorization code for access token using PKCE.
    
    Args:
        request: Contains authorization code and code_verifier from PKCE flow
    
    Returns:
        Dict containing access_token, refresh_token, and expires_in
    """
    if not all([CLIENT_ID, CLIENT_SECRET, REDIRECT_URI]):
        raise HTTPException(
            status_code=500, 
            detail="Server configuration error: missing Spotify credentials"
        )

    async with httpx.AsyncClient() as client:
        response = await client.post(
            SPOTIFY_TOKEN_URL,
            data={
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "grant_type": "authorization_code",
                "code": request.code,
                "redirect_uri": REDIRECT_URI,
                "code_verifier": request.code_verifier,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )

    if response.status_code != 200:
        error_detail = response.json() if response.headers.get('content-type') == 'application/json' else response.text
        raise HTTPException(
            status_code=response.status_code,
            detail=f"Spotify token exchange failed: {error_detail}"
        )

    tokens = response.json()

    return {
        "access_token": tokens["access_token"],
        "refresh_token": tokens["refresh_token"],
        "expires_in": tokens["expires_in"],
    }

@router.post("/auth/spotify/refresh")
async def refresh_spotify_token(request: RefreshTokenRequest):
    """
    Refresh an expired Spotify access token.
    
    Args:
        request: Contains the refresh_token
    
    Returns:
        Dict containing new access_token and expires_in
    """
    if not all([CLIENT_ID, CLIENT_SECRET]):
        raise HTTPException(
            status_code=500,
            detail="Server configuration error: missing Spotify credentials"
        )

    async with httpx.AsyncClient() as client:
        response = await client.post(
            SPOTIFY_TOKEN_URL,
            data={
                "client_id": CLIENT_ID,
                "client_secret": CLIENT_SECRET,
                "grant_type": "refresh_token",
                "refresh_token": request.refresh_token,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )

    if response.status_code != 200:
        error_detail = response.json() if response.headers.get('content-type') == 'application/json' else response.text
        raise HTTPException(
            status_code=response.status_code,
            detail=f"Spotify token refresh failed: {error_detail}"
        )

    tokens = response.json()

    return {
        "access_token": tokens["access_token"],
        "expires_in": tokens["expires_in"],
    }