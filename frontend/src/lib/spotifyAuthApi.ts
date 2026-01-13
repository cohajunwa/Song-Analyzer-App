import { APIClient } from "./apiClient";

const apiClient = new APIClient();

export interface TokenExchangeRequest {
    code: string;
    code_verifier: string;
}

export interface TokenExchangeResponse {
    access_token: string;
    refresh_token: string;
    expires_in: number;
}

export interface RefreshTokenRequest {
    refresh_token: string;
}

export interface RefreshTokenResponse {
    access_token: string;
    expires_in: number;
}

export const spotifyAuthApi = {
    exchangeCodeForToken: (data: TokenExchangeRequest): Promise<TokenExchangeResponse> => {
        return apiClient.post('/auth/spotify/callback', JSON.stringify(data));
    },

    refreshAccessToken: (data: RefreshTokenRequest): Promise<RefreshTokenResponse> => {
        return apiClient.post('/auth/spotify/refresh', JSON.stringify(data));
    }
};