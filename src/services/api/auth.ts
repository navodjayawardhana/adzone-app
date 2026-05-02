import apiClient from './client';
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  VerifyOtpRequest,
  SocialLoginRequest,
  User,
} from '@/types';

export const authApi = {
  // Login with email/phone and password
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/login', data);
    return response.data;
  },

  // Register new user
  register: async (data: RegisterRequest): Promise<ApiResponse<{ user: User }>> => {
    const response = await apiClient.post<ApiResponse<{ user: User }>>('/register', data);
    return response.data;
  },

  // Send verification code (OTP)
  sendVerificationCode: async (phone: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>(
      '/send/verification-code',
      { phone }
    );
    return response.data;
  },

  // Verify registration OTP
  verifyOtp: async (data: VerifyOtpRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(
      '/verify/registration-otp',
      data
    );
    return response.data;
  },

  // Social login (Google/Facebook)
  socialLogin: async (data: SocialLoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/social-login', data);
    return response.data;
  },

  // Send password reset code
  sendPasswordResetCode: async (phone: string): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>(
      '/password/reset-code',
      { phone }
    );
    return response.data;
  },

  // Verify password reset OTP
  verifyPasswordResetOtp: async (
    data: VerifyOtpRequest
  ): Promise<ApiResponse<{ reset_token: string }>> => {
    const response = await apiClient.post<ApiResponse<{ reset_token: string }>>(
      '/password/verify-code',
      data
    );
    return response.data;
  },

  // Reset password
  resetPassword: async (data: {
    phone: string;
    reset_token: string;
    password: string;
    password_confirmation: string;
  }): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>(
      '/password/reset',
      data
    );
    return response.data;
  },

  // Logout
  logout: async (): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>('/logout');
    return response.data;
  },

  // Get current user
  getUser: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get<ApiResponse<User>>('/user');
    return response.data;
  },

  // Update profile
  updateProfile: async (data: {
    name?: string;
    email?: string;
    phone?: string;
    address?: string;
    profile_image?: string | null;
  }): Promise<ApiResponse<User>> => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'profile_image' && value) {
        const filename = value.split('/').pop() || 'profile.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('profile_image', {
          uri: value,
          name: filename,
          type,
        } as unknown as Blob);
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const response = await apiClient.post<ApiResponse<User>>('/user/update', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Change password
  changePassword: async (data: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<ApiResponse<{ message: string }>> => {
    const response = await apiClient.post<ApiResponse<{ message: string }>>(
      '/user/change-password',
      data
    );
    return response.data;
  },

  // Get membership plans
  getMembershipPlans: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/membership-plans');
    return response.data;
  },
};

export default authApi;
