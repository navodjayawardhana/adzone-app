import apiClient from './client';
import type { ApiResponse, Banner } from '@/types';

// Transform backend banner to mobile app format
const transformBanner = (backendBanner: any): Banner => {
  return {
    id: backendBanner.id,
    title: backendBanner.title || undefined,
    image: backendBanner.image_url || backendBanner.image || '',
    link: backendBanner.link || undefined,
    position: backendBanner.position || 'top',
    is_active: backendBanner.is_active ?? true,
  };
};

// Transform array of banners
const transformBannersArray = (banners: any[]): Banner[] => {
  if (!Array.isArray(banners)) return [];
  return banners.map(transformBanner);
};

export const bannersApi = {
  // Get top and bottom banners
  getTopBottomBanners: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await apiClient.get<ApiResponse<any>>('/banners/top-bottom');
    const banners = response.data.data || [];
    return {
      ...response.data,
      data: transformBannersArray(banners),
    };
  },

  // Get super ads banners
  getSuperAdsBanners: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await apiClient.get<ApiResponse<any>>('/banners/super-ads');
    const banners = response.data.data || [];
    return {
      ...response.data,
      data: transformBannersArray(banners),
    };
  },

  // Get top ads banners
  getTopAdsBanners: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await apiClient.get<ApiResponse<any>>('/banners/top-ads');
    const banners = response.data.data || [];
    return {
      ...response.data,
      data: transformBannersArray(banners),
    };
  },
};

export default bannersApi;
