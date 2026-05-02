import apiClient from './client';
import type { ApiResponse, District, City } from '@/types';

export const locationsApi = {
  // Get all districts
  getDistricts: async (): Promise<ApiResponse<District[]>> => {
    const response = await apiClient.get<ApiResponse<any>>('/get/districts');
    const districts = response.data.data || [];
    return {
      ...response.data,
      data: districts,
    };
  },

  // Get district with cities
  getDistrictWithCities: async (districtId: number): Promise<ApiResponse<District>> => {
    const response = await apiClient.get<ApiResponse<any>>('/get/districts', {
      params: { district_id: districtId },
    });
    const data = response.data.data || {};
    // Backend returns { district: {...}, cities: [...] }
    return {
      ...response.data,
      data: {
        ...data.district,
        cities: data.cities || [],
      },
    };
  },

  // Get cities by district
  getCitiesByDistrict: async (districtId: number): Promise<ApiResponse<City[]>> => {
    const response = await apiClient.get<ApiResponse<any>>('/get/districts', {
      params: { district_id: districtId },
    });
    const data = response.data.data || {};
    // Backend returns { district: {...}, cities: [...] }
    return {
      ...response.data,
      data: data.cities || [],
    };
  },
};

export default locationsApi;
