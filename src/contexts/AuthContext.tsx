import React, { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import apiCaller from "@/lib/api-caller";
import { API_ROUTES } from "@/constants/api-routes";
import {
	storeAuthTokens,
	clearAuthTokens,
	getAccessToken,
	isAuthenticated,
} from "@/lib/cookies";

interface User {
	id: string;
	email: string;
	full_name: string | null;
	email_verified: boolean;
	created_at: string;
	updated_at: string;
}

interface Profile {
	id: string;
	user_id: string;
	full_name: string | null;
	role:
		| "admin"
		| "grower"
		| "cultivation_lead"
		| "qa_manager"
		| "packaging_dispatch"
		| "environmental_tech";
	email_verified: boolean;
	status: string;
	facility: string;
	invitation_token: string;
	created_at: string;
	updated_at: string;
}

interface AuthContextType {
	user: User | null;
	profile: Profile | null;
	loading: boolean;
	otpStep: boolean;
	signIn: (
		email: string,
		password: string
	) => Promise<{ error: any; requiresOtp?: boolean }>;
	verifyOtp: (otp: string) => Promise<{ error: any }>;
	signUp: (
		email: string,
		password: string,
		fullName: string
	) => Promise<{ error: any }>;
	signOut: () => Promise<void>;
	updateProfile: (updates: Partial<Profile>) => Promise<{ error: any }>;
	refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [user, setUser] = useState<User | null>(null);
	const [profile, setProfile] = useState<Profile | null>(null);
	const [loading, setLoading] = useState(true);
	const [otpStep, setOtpStep] = useState(false);
	const [tempCredentials, setTempCredentials] = useState<{
		email: string;
		password: string;
	} | null>(null);
	const { toast } = useToast();

	const fetchUserProfile = async () => {
		try {
			const response = await apiCaller(API_ROUTES.AUTH.ME, "GET");
			const userData = response.data.data.user; // Backend returns nested data with user object

			// Transform backend user data to match our interface
			const transformedUser = {
				id: userData.id,
				email: userData.email,
				full_name: userData.fullName,
				email_verified: userData.emailVerified,
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			};

			// Create profile from user data
			const profileData = {
				id: userData.id,
				user_id: userData.id,
				full_name: userData.fullName,
				role: userData.role as any,
				email_verified: userData.emailVerified,
				status: "active",
				facility: "Default Facility",
				invitation_token: "",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			};

			setUser(transformedUser);
			setProfile(profileData);
		} catch (error) {
			console.error("Error fetching user profile:", error);
			// If we can't fetch user data, they're not authenticated
			setUser(null);
			setProfile(null);
		}
	};

	useEffect(() => {
		const initializeAuth = async () => {
			try {
				// Check if user has valid tokens
				if (isAuthenticated()) {
					await fetchUserProfile();
				}
			} catch (error) {
				console.error("Auth initialization error:", error);
				// Clear invalid tokens
				clearAuthTokens();
				setUser(null);
				setProfile(null);
			} finally {
				setLoading(false);
			}
		};

		initializeAuth();
	}, []);

	const signIn = async (email: string, password: string) => {
		try {
			// Clear any existing tokens
			clearAuthTokens();

			const response = await apiCaller(API_ROUTES.AUTH.LOGIN, "POST", {
				email,
				password,
			});

			const { accessToken, refreshToken, user: userData } = response.data.data;

			// Store tokens in cookies
			storeAuthTokens(accessToken, refreshToken);

			// Set user and profile data
			// Transform backend user data to match our interface
			const transformedUser = {
				id: userData.id,
				email: userData.email,
				full_name: userData.fullName,
				email_verified: userData.emailVerified,
				created_at: new Date().toISOString(), // Backend doesn't provide this
				updated_at: new Date().toISOString(), // Backend doesn't provide this
			};

			// Create profile from user data (backend doesn't have separate profile)
			const profileData = {
				id: userData.id,
				user_id: userData.id,
				full_name: userData.fullName,
				role: userData.role as any,
				email_verified: userData.emailVerified,
				status: "active",
				facility: "Default Facility", // Backend doesn't provide this
				invitation_token: "",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			};

			setUser(transformedUser);
			setProfile(profileData);

			toast({
				title: "Sign In Successful",
				description: "Welcome back!",
			});

			return { error: null };
		} catch (error: any) {
			// Handle backend error structure
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Sign in failed";

			toast({
				title: "Sign In Failed",
				description: errorMessage,
				variant: "destructive",
			});
			return { error: errorMessage };
		}
	};

	const verifyOtp = async (otp: string) => {
		try {
			const timestamp = new Date().toISOString();
			console.log(`[${timestamp}] OTP verification started with:`, {
				otp,
				tempCredentials,
			});

			// For demo purposes, accept "1234" as valid OTP and create mock session
			if (
				otp === "1234" &&
				tempCredentials &&
				tempCredentials.email.includes("demo@")
			) {
				console.log(
					`[${timestamp}] Demo OTP validation passed, setting up demo session`
				);

				// Create mock user and profile for demo mode
				const mockUser = {
					id: "00000000-0000-4000-8000-000000000001",
					email: tempCredentials.email,
					full_name: "Demo User",
					email_verified: true,
					created_at: new Date().toISOString(),
					updated_at: new Date().toISOString(),
				};

				const mockProfile = {
					id: "00000000-0000-4000-8000-000000000002",
					user_id: "00000000-0000-4000-8000-000000000001",
					full_name: "Demo User",
					role: "admin" as const,
					email_verified: true,
					status: "active",
					facility: "Demo Facility",
					invitation_token: "",
					created_at: new Date().toISOString(),
					updated_at: new Date().toISOString(),
				};

				// Store demo tokens
				storeAuthTokens("demo-access-token", "demo-refresh-token");

				setUser(mockUser);
				setProfile(mockProfile);
				setOtpStep(false);
				setTempCredentials(null);

				toast({
					title: "Demo Access Granted",
					description: "Successfully authenticated in demo mode.",
				});
				return { error: null };
			} else {
				// For real users, verify OTP with backend
				if (!tempCredentials) {
					throw new Error("No credentials found for OTP verification");
				}

				const response = await apiCaller(API_ROUTES.AUTH.VERIFY_OTP, "POST", {
					email: tempCredentials.email,
					otp,
				});

				const {
					accessToken,
					refreshToken,
					user: userData,
				} = response.data.data;

				// Store tokens in cookies
				storeAuthTokens(accessToken, refreshToken);

				// Transform backend user data to match our interface
				const transformedUser = {
					id: userData.id,
					email: userData.email,
					full_name: userData.fullName,
					email_verified: userData.emailVerified,
					created_at: new Date().toISOString(),
					updated_at: new Date().toISOString(),
				};

				// Create profile from user data
				const profileData = {
					id: userData.id,
					user_id: userData.id,
					full_name: userData.fullName,
					role: userData.role as any,
					email_verified: userData.emailVerified,
					status: "active",
					facility: "Default Facility",
					invitation_token: "",
					created_at: new Date().toISOString(),
					updated_at: new Date().toISOString(),
				};

				// Set user and profile data
				setUser(transformedUser);
				setProfile(profileData);
				setOtpStep(false);
				setTempCredentials(null);

				toast({
					title: "OTP Verified",
					description: "Successfully authenticated.",
				});

				return { error: null };
			}
		} catch (error: any) {
			console.error("OTP verification error:", error);
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"OTP verification failed";

			toast({
				title: "OTP Verification Failed",
				description: errorMessage,
				variant: "destructive",
			});
			return { error: errorMessage };
		}
	};

	const signUp = async (email: string, password: string, fullName: string) => {
		try {
			const response = await apiCaller(API_ROUTES.AUTH.REGISTER, "POST", {
				fullName,
				email,
				password,
				confirmPassword: password,
			});

			toast({
				title: "Account Created",
				description: "Please check your email to verify your account.",
			});

			return { error: null };
		} catch (error: any) {
			// Handle validation errors from backend
			if (
				error.response?.data?.details &&
				Array.isArray(error.response.data.details)
			) {
				const validationErrors = error.response.data.details;
				const errorMessages = validationErrors
					.map((err: any) => `${err.field}: ${err.message}`)
					.join(", ");

				toast({
					title: "Sign Up Failed",
					description: errorMessages,
					variant: "destructive",
				});
				return { error: errorMessages };
			}

			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Sign up failed";

			toast({
				title: "Sign Up Failed",
				description: errorMessage,
				variant: "destructive",
			});
			return { error: errorMessage };
		}
	};

	const signOut = async () => {
		try {
			// Call backend logout endpoint if user is authenticated
			if (isAuthenticated()) {
				try {
					await apiCaller(API_ROUTES.AUTH.LOGOUT, "POST");
				} catch (error) {
					console.warn(
						"Backend logout failed, but continuing with local logout:",
						error
					);
				}
			}

			// Clear tokens and local state
			clearAuthTokens();
			setUser(null);
			setProfile(null);

			toast({
				title: "Signed Out",
				description: "You have been successfully signed out.",
			});
		} catch (error) {
			console.error("Error signing out:", error);
			// Even if logout fails, clear local state
			clearAuthTokens();
			setUser(null);
			setProfile(null);
		}
	};

	const updateProfile = async (updates: Partial<Profile>) => {
		try {
			if (!user) throw new Error("No user logged in");

			const response = await apiCaller(API_ROUTES.AUTH.ME, "PATCH", updates);
			const { profile: updatedProfile } = response.data;

			setProfile(updatedProfile);

			toast({
				title: "Profile Updated",
				description: "Your profile has been successfully updated.",
			});

			return { error: null };
		} catch (error: any) {
			const errorMessage =
				error.response?.data?.error ||
				error.response?.data?.message ||
				error.message ||
				"Failed to update profile";

			toast({
				title: "Update Failed",
				description: errorMessage,
				variant: "destructive",
			});
			return { error: errorMessage };
		}
	};

	const refreshUser = async () => {
		try {
			await fetchUserProfile();
		} catch (error) {
			console.error("Error refreshing user data:", error);
		}
	};

	const value = {
		user,
		profile,
		loading,
		otpStep,
		signIn,
		verifyOtp,
		signUp,
		signOut,
		updateProfile,
		refreshUser,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};
