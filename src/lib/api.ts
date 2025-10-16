// lib/api.ts
import { API_ROUTES } from "@/constants/api-routes";
// import { ROUTES } from "@/constants/routes";
import axios, {
	AxiosError,
	AxiosInstance,
	InternalAxiosRequestConfig,
} from "axios";

const BACKEND_URL =
	import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8000/api/v1";

interface PendingRequest {
	resolve: (token: string) => void;
	reject: (error: unknown) => void;
}

export class ApiClient {
	private axios: AxiosInstance;
	private isRefreshing = false;
	private queue: PendingRequest[] = [];

	constructor() {
		this.axios = axios.create({
			baseURL: BACKEND_URL,
			withCredentials: true,
			headers: { "Content-Type": "application/json" },
		});

		this.axios.interceptors.request.use(this.attachAccessToken.bind(this));
		this.axios.interceptors.response.use(
			(res) => res,
			this.handleResponseError.bind(this)
		);
	}

	private attachAccessToken(config: InternalAxiosRequestConfig) {
		// Get token from cookies instead of localStorage
		const token = this.getTokenFromCookies("accessToken");
		if (token && config.headers) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		return config;
	}

	private getTokenFromCookies(tokenName: string): string | null {
		if (typeof document === "undefined") return null;

		const cookies = document.cookie.split(";");
		const tokenCookie = cookies.find((cookie) =>
			cookie.trim().startsWith(`${tokenName}=`)
		);

		return tokenCookie ? tokenCookie.split("=")[1] : null;
	}

	private async refreshAccessToken(): Promise<string> {
		const { data } = await this.axios.post(API_ROUTES.AUTH.REFRESH_TOKEN);
		const newToken = data.access_token as string;

		// Store new token in cookies
		if (typeof document !== "undefined") {
			document.cookie = `accessToken=${newToken}; path=/; max-age=${
				7 * 24 * 60 * 60
			}; SameSite=Lax; Secure`;
		}

		this.axios.defaults.headers.common.Authorization = `Bearer ${newToken}`;
		return newToken;
	}

	private processQueue(error: unknown, token: string | null = null) {
		this.queue.forEach(({ resolve, reject }) => {
			if (error) reject(error);
			else resolve(token!);
		});
		this.queue = [];
	}

	private async handleResponseError(error: AxiosError) {
		const originalReq = error.config as InternalAxiosRequestConfig & {
			_retry?: boolean;
		};

		// ** ADD THIS CHECK HERE **
		// If the failed request was the login attempt itself,
		// do not try to refresh the token. Just pass the error along.
		// Ensure API_ROUTES.AUTH.LOGIN is the exact URL path string used in the apiCaller.
		// If API_ROUTES.AUTH.LOGIN includes the base URL, you might need to compare against error.config.url directly
		// or ensure originalReq.url is just the path segment.
		// Assuming originalReq.url is the path relative to baseURL (e.g., "/auth/login")
		if (originalReq.url === API_ROUTES.AUTH.LOGIN) {
			console.log("ApiClient: Login attempt failed. Bypassing token refresh.");
			return Promise.reject(error);
		}

		if (error.response?.status === 401 && !originalReq._retry) {
			originalReq._retry = true;

			if (this.isRefreshing) {
				return new Promise((resolve, reject) => {
					this.queue.push({ resolve, reject });
				}).then((token) => {
					originalReq.headers!["Authorization"] = `Bearer ${token}`;
					return this.axios.request(originalReq);
				});
			}

			this.isRefreshing = true;
			try {
				const newToken = await this.refreshAccessToken();
				this.processQueue(null, newToken);
				originalReq.headers!["Authorization"] = `Bearer ${newToken}`;
				return this.axios.request(originalReq);
			} catch (refreshError) {
				this.processQueue(refreshError, null);

				// Clear tokens from cookies
				if (typeof document !== "undefined") {
					document.cookie =
						"accessToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
					document.cookie =
						"refreshToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
				}

				if (typeof window !== "undefined") {
					// Check if not already on login page or if it's an auth related path
					// const loginPath = ROUTES.LANDING.replace(/\/$/, "");
					const loginPath = "/";
					const currentPath = window.location.pathname.replace(/\/$/, "");
					if (currentPath !== loginPath) {
						// Trigger a more controlled logout via context if possible, or redirect.
						// For now, keeping the redirect but it's often better if UserContext handles this.
						console.error(
							"ApiClient: Token refresh failed, redirecting to login."
						);
						window.location.href = "/";
					}
				}
				return Promise.reject(refreshError);
			} finally {
				this.isRefreshing = false;
			}
		}
		return Promise.reject(error);
	}

	public get instance(): AxiosInstance {
		return this.axios;
	}
}

export const api = new ApiClient().instance;
