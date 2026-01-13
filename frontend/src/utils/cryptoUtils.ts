/**
 * Generates high entryopy cryptographic random string
 * @param length 
 * @returns random string
 */
export const generateRandomString = (length: number): string => {
  const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, value) => acc + charset[value % charset.length], "");
};


/**
 * Hashes plain string using SHA-256 algorithm
 * @param plain 
 * @returns hashed string
 */
export const sha256 = async (plain: string): Promise<ArrayBuffer> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(plain);
  return window.crypto.subtle.digest("SHA-256", data);
};

/**
 * Encodes input with base64 representation
 * @param input 
 * @returns 
 */
export const base64encode = (input: ArrayBuffer): string => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
};

/**
 * Generate a code challenge from a code verifier
 * @param codeVerifier A high-entropy cryptographic random string
 * @returns code challenge
 */
export const generateCodeChallenge = async (codeVerifier: string) => {
    const hashed = await sha256(codeVerifier);
    return base64encode(hashed);
}