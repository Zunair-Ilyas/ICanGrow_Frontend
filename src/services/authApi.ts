import axios from 'axios';
import { API_ROUTES } from '@/constants/api-routes';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  status: 'active' | 'inactive';
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

export const authApi = {
  // Get Current User
  getCurrentUser: async (): Promise<{ success: boolean; data: { user: User } }> => {
    const response = await axios.get('/auth/me');
    return response.data;
  }
};
