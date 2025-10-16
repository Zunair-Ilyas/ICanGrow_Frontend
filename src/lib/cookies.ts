/**
 * Auth Storage Utility - Cookie-Only Approach
 *
 * This utility manages authentication tokens using only cookies
 * for both client-side API calls and server-side route protection.
 */

/**
 * Store authentication tokens in cookies only
 * @param accessToken - JWT access token
 * @param refreshToken - JWT refresh token
 */
export function storeAuthTokens(accessToken: string, refreshToken: string) {
	if (typeof document !== "undefined") {
		// Access token expires in 7 days (matches JWT expiration)
		document.cookie = `accessToken=${accessToken}; path=/; max-age=${
			7 * 24 * 60 * 60
		}; SameSite=Lax; Secure`;

		// Refresh token expires in 30 days
		document.cookie = `refreshToken=${refreshToken}; path=/; max-age=${
			30 * 24 * 60 * 60
		}; SameSite=Lax; Secure`;
	}
}

/**
 * Clear authentication tokens from cookies
 */
export function clearAuthTokens() {
	if (typeof document !== "undefined") {
		document.cookie =
			"accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
		document.cookie =
			"refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
	}
}

/**
 * Get access token from cookies (works on both client and server)
 */
export function getAccessToken(): string | null {
	if (typeof document === "undefined") return null;

	const cookies = document.cookie.split(";");
	const accessTokenCookie = cookies.find((cookie) =>
		cookie.trim().startsWith("accessToken=")
	);

	return accessTokenCookie ? accessTokenCookie.split("=")[1] : null;
}

/**
 * Get refresh token from cookies (works on both client and server)
 */
export function getRefreshToken(): string | null {
	if (typeof document === "undefined") return null;

	const cookies = document.cookie.split(";");
	const refreshTokenCookie = cookies.find((cookie) =>
		cookie.trim().startsWith("refreshToken=")
	);

	return refreshTokenCookie ? refreshTokenCookie.split("=")[1] : null;
}

/**
 * Check if user is authenticated (has valid tokens)
 */
export function isAuthenticated(): boolean {
	return !!getAccessToken();
}
