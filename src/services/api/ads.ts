import apiClient from './client';
import type {
  ApiResponse,
  Ad,
  AdListItem,
  AdFilters,
  PaginatedResponse,
  PostAdFormData,
} from '@/types';

// Base URL for images
const STORAGE_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || 'https://adzone.space';

// Map ads_package number to ad_type string
const AD_TYPE_MAP: Record<number, 'free' | 'top' | 'super' | 'urgent'> = {
  1: 'free',
  3: 'top',
  4: 'urgent',
  6: 'super',
};

// Transform backend ad to mobile app format
const transformAd = (backendAd: any): AdListItem => {
  return {
    id: backendAd.adsId || backendAd.id,
    title: backendAd.title || '',
    price: parseFloat(backendAd.price) || 0,
    pricing_type: backendAd.price_type === 'negotiable' ? 'negotiable' : 'fixed',
    main_image: backendAd.mainImage
      ? `${STORAGE_BASE_URL}/storage/${backendAd.mainImage}`
      : backendAd.main_image || '',
    district: backendAd.main_location
      ? { name: backendAd.main_location.name }
      : backendAd.district || null,
    city: backendAd.sub_location
      ? { name: backendAd.sub_location.name }
      : backendAd.city || null,
    ad_type: AD_TYPE_MAP[backendAd.ads_package] || backendAd.ad_type || 'free',
    created_at: backendAd.created_at || '',
  };
};

// Transform array of ads
const transformAdsArray = (ads: any[]): AdListItem[] => {
  if (!Array.isArray(ads)) return [];
  return ads.map(transformAd);
};

export const adsApi = {
  // Get super ads for homepage
  getSuperAds: async (): Promise<ApiResponse<AdListItem[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/super-ads');
    return {
      ...response.data,
      data: transformAdsArray(response.data.data),
    };
  },

  // Get top ads for homepage
  getTopAds: async (): Promise<ApiResponse<AdListItem[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/top-ads');
    return {
      ...response.data,
      data: transformAdsArray(response.data.data),
    };
  },

  // Get latest ads for homepage
  getLatestAds: async (): Promise<ApiResponse<AdListItem[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/latest-ads');
    return {
      ...response.data,
      data: transformAdsArray(response.data.data),
    };
  },

  // Get home page ads (combined)
  getHomePageAds: async (): Promise<
    ApiResponse<{
      super_ads: AdListItem[];
      top_ads: AdListItem[];
      latest_ads: AdListItem[];
    }>
  > => {
    const response = await apiClient.get<ApiResponse<any>>('/home-page-ads');
    const data = response.data.data || {};
    return {
      ...response.data,
      data: {
        super_ads: transformAdsArray(data.super_ads || []),
        top_ads: transformAdsArray(data.top_ads || []),
        latest_ads: transformAdsArray(data.latest_ads || []),
      },
    };
  },

  // Browse ads with filters
  browseAds: async (filters: AdFilters): Promise<ApiResponse<PaginatedResponse<AdListItem>>> => {
    const response = await apiClient.get<ApiResponse<any>>('/browse-ads', {
      params: filters,
    });
    const responseData = response.data.data || {};
    // Handle both 'items' and 'data' keys from backend
    const items = responseData.items || responseData.data || [];
    const meta = responseData.meta || {};
    return {
      ...response.data,
      data: {
        data: transformAdsArray(items),
        current_page: meta.current_page || responseData.current_page || 1,
        last_page: meta.last_page || responseData.last_page || 1,
        per_page: meta.per_page || responseData.per_page || 30,
        total: meta.total || responseData.total || 0,
      },
    };
  },

  // Search ads
  searchAds: async (
    query: string,
    filters?: AdFilters
  ): Promise<ApiResponse<PaginatedResponse<AdListItem>>> => {
    const response = await apiClient.get<ApiResponse<any>>('/search', {
      params: { query, ...filters },
    });
    const ads = response.data.data || [];
    // Search endpoint returns array directly, wrap in paginated format
    return {
      ...response.data,
      data: {
        data: transformAdsArray(Array.isArray(ads) ? ads : []),
        current_page: 1,
        last_page: 1,
        per_page: ads.length || 30,
        total: ads.length || 0,
      },
    };
  },

  // Get single ad details
  getAdDetails: async (adId: number): Promise<ApiResponse<Ad>> => {
    const response = await apiClient.get<any>(`/ads/${adId}`);
    const data = response.data;

    // Backend returns { ad, brand, model, mainImage, subImages, relatedAds, ... }
    const backendAd = data.ad || data;
    const mainImage = data.mainImage || backendAd.mainImage;
    const subImages = data.subImages || backendAd.subImage || [];

    // Transform to mobile app format
    const transformedAd: Ad = {
      id: backendAd.adsId || backendAd.id,
      title: backendAd.title || '',
      description: backendAd.description || '',
      price: parseFloat(backendAd.price) || 0,
      pricing_type: backendAd.price_type === 'negotiable' ? 'negotiable' : 'fixed',
      condition: backendAd.condition === 'used' ? 'used' : 'new',
      post_type: backendAd.post_type || 'sale',
      category_id: backendAd.cat_id || backendAd.category_id,
      subcategory_id: backendAd.sub_cat_id || backendAd.subcategory_id,
      district_id: backendAd.location || backendAd.district_id,
      city_id: backendAd.sublocation || backendAd.city_id,
      user_id: backendAd.user_id,
      status: backendAd.status === 1 ? 'active' : 'pending',
      ad_type: AD_TYPE_MAP[backendAd.ads_package] || 'free',
      views_count: backendAd.view_count || 0,
      main_image: mainImage ? `${STORAGE_BASE_URL}/storage/${mainImage}` : '',
      images: Array.isArray(subImages)
        ? subImages.map((img: string, index: number) => ({
            id: index,
            ad_id: backendAd.adsId,
            image: `${STORAGE_BASE_URL}/storage/${img}`,
            is_main: index === 0,
          }))
        : [],
      user: backendAd.user
        ? {
            id: backendAd.user.id,
            name: `${backendAd.user.first_name || ''} ${backendAd.user.last_name || ''}`.trim() || backendAd.user.name,
            email: backendAd.user.email || '',
            phone: backendAd.user.phone_number || backendAd.user.phone || '',
            profile_image: backendAd.user.profileImage
              ? `${STORAGE_BASE_URL}/storage/profile_images/${backendAd.user.profileImage}`
              : undefined,
            created_at: backendAd.user.created_at || '',
            updated_at: backendAd.user.updated_at || '',
          }
        : undefined,
      category: backendAd.category
        ? { id: backendAd.category.id, name: backendAd.category.name, url: backendAd.category.url }
        : undefined,
      district: backendAd.main_location
        ? { id: backendAd.main_location.id, name: backendAd.main_location.name }
        : undefined,
      city: backendAd.sub_location
        ? { id: backendAd.sub_location.id, name: backendAd.sub_location.name, district_id: backendAd.location }
        : undefined,
      created_at: backendAd.created_at || '',
      updated_at: backendAd.updated_at || '',
    };

    return {
      status: true,
      message: 'Ad details fetched successfully',
      data: transformedAd,
    };
  },

  // Get related ads (included in ad details response)
  getRelatedAds: async (adId: number): Promise<ApiResponse<AdListItem[]>> => {
    const response = await apiClient.get<any>(`/ads/${adId}`);
    const relatedAds = response.data.relatedAds || [];
    return {
      status: true,
      message: 'Related ads fetched successfully',
      data: transformAdsArray(relatedAds),
    };
  },

  // Get packages
  getPackages: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/packages');
    return response.data;
  },

  // Create ad (alias for postAd with payment support)
  createAd: async (data: any): Promise<ApiResponse<Ad & { payment_url?: string }>> => {
    const formData = new FormData();

    // Append text fields
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'images') return;
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    // Append images
    if (data.images && data.images.length > 0) {
      data.images.forEach((imageUri: string, index: number) => {
        const filename = imageUri.split('/').pop() || `image_${index}.jpg`;
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append(`images[${index}]`, {
          uri: imageUri,
          name: filename,
          type,
        } as unknown as Blob);
      });
    }

    const response = await apiClient.post<ApiResponse<Ad & { payment_url?: string }>>(
      '/user-ad-posts',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // Post new ad
  postAd: async (data: PostAdFormData): Promise<ApiResponse<Ad>> => {
    const formData = new FormData();

    // Append text fields
    Object.entries(data).forEach(([key, value]) => {
      if (key === 'images' || key === 'main_image') return;
      if (key === 'additional_fields' && value) {
        formData.append(key, JSON.stringify(value));
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    // Append main image
    if (data.main_image) {
      const mainImageUri = data.main_image;
      const filename = mainImageUri.split('/').pop() || 'main_image.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';

      formData.append('main_image', {
        uri: mainImageUri,
        name: filename,
        type,
      } as unknown as Blob);
    }

    // Append additional images
    if (data.images && data.images.length > 0) {
      data.images.forEach((imageUri, index) => {
        const filename = imageUri.split('/').pop() || `image_${index}.jpg`;
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append(`images[${index}]`, {
          uri: imageUri,
          name: filename,
          type,
        } as unknown as Blob);
      });
    }

    const response = await apiClient.post<ApiResponse<Ad>>('/user-ad-posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default adsApi;
