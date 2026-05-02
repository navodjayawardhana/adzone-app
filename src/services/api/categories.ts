import apiClient from './client';
import type { ApiResponse, Category, SubCategory, Brand } from '@/types';

// Transform backend category to mobile app format
const transformCategory = (backendCat: any): Category => {
  return {
    id: backendCat.id,
    name: backendCat.name,
    url: backendCat.url || '',
    image: backendCat.image_url || backendCat.image || undefined,
    icon: backendCat.icon_url || backendCat.icon || undefined,
    ads_count: backendCat.ads_count || 0,
  };
};

// Transform subcategory
const transformSubcategory = (backendSub: any, categoryId: number): SubCategory => {
  return {
    id: backendSub.id,
    name: backendSub.name,
    url: backendSub.url || '',
    category_id: categoryId,
    image: backendSub.image_url || backendSub.image || undefined,
    ads_count: backendSub.ads_count || 0,
  };
};

export const categoriesApi = {
  // Get all categories for homepage
  getHomeCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/home-categories');
    const categories = response.data.data || [];
    return {
      ...response.data,
      data: categories.map(transformCategory),
    };
  },

  // Get subcategories by category ID
  getSubcategories: async (categoryId: number): Promise<ApiResponse<SubCategory[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(
      `/category/${categoryId}/subcategories`
    );
    const subcategories = response.data.data || [];
    return {
      ...response.data,
      data: subcategories.map((sub: any) => transformSubcategory(sub, categoryId)),
    };
  },

  // Get brands by category and subcategory (for vehicles etc.)
  getBrands: async (
    categoryId: number,
    subcategoryId?: number
  ): Promise<ApiResponse<Brand[]>> => {
    const response = await apiClient.get<ApiResponse<Brand[]>>('/brands', {
      params: {
        category_id: categoryId,
        subcategory_id: subcategoryId,
      },
    });
    return response.data;
  },
};

export default categoriesApi;
