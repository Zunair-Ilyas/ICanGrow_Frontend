// Auth API Service - Handles authentication API calls
import { BaseApiService } from './base.service';
import { API_ROUTES } from '@/constants/api-routes';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

export class AuthService extends BaseApiService {
  async signup(data: SignupRequest): Promise<AuthResponse> {
    const response = await this.post<AuthResponse>(API_ROUTES.AUTH.REGISTER, data);
    return response.data;
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.post<AuthResponse>(API_ROUTES.AUTH.LOGIN, data);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    const response = await this.post<{ access_token: string }>(API_ROUTES.AUTH.REFRESH_TOKEN, {
      refreshToken
    });
    return response.data;
  }

  async verifyEmail(token: string, type: string): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.VERIFY_EMAIL, {
      token,
      type
    });
    return response.data;
  }

  async resendVerification(email: string): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.RESEND_VERIFICATION_EMAIL, {
      email
    });
    return response.data;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.FORGOT_PASSWORD, {
      email
    });
    return response.data;
  }

  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.RESET_PASSWORD, {
      token,
      password
    });
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.CHANGE_PASSWORD, {
      currentPassword,
      newPassword
    });
    return response.data;
  }

  async logout(): Promise<{ message: string }> {
    const response = await this.post<{ message: string }>(API_ROUTES.AUTH.LOGOUT);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.get<User>(API_ROUTES.AUTH.ME);
    return response.data;
  }
}

