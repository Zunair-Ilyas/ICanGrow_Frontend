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

export interface UserFilters {
  role?: string;
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface UserInvitationData {
  email: string;
  role: string;
}

export interface UserInvitation {
  id: string;
  email: string;
  role: string;
  status: 'pending' | 'accepted' | 'expired';
  invited_by: string;
  expires_at: string;
  created_at: string;
  accepted_at: string | null;
}

export const usersApi = {
  // List Users
  getUsers: async (filters: UserFilters = {}) => {
    const response = await axios.get('/users', { params: filters });
    return response.data;
  },

  // Get User by ID
  getUserById: async (userId: string) => {
    const response = await axios.get(`/users/${userId}`);
    return response.data;
  },

  // Send User Invitation
  inviteUser: async (invitationData: UserInvitationData) => {
    const response = await axios.post('/users/invite', invitationData);
    return response.data;
  },

  // Update User
  updateUser: async (userId: string, updates: Partial<User>) => {
    const response = await axios.put(`/users/${userId}`, updates);
    return response.data;
  },

  // Get User Invitations
  getUserInvitations: async (filters: { status?: string; page?: number; limit?: number } = {}) => {
    const response = await axios.get('/users/invitations', { params: filters });
    return response.data;
  }
};
