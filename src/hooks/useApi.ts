import { useQuery, useMutation, useInfiniteQuery, UseQueryOptions } from '@tanstack/react-query';
import { adsApi, categoriesApi, locationsApi, bannersApi, authApi } from '@/services/api';
import type { AdFilters, Ad, AdListItem, Category, District, Banner, PaginatedResponse } from '@/types';

// Query keys
export const queryKeys = {
  // Ads
  superAds: ['ads', 'super'],
  topAds: ['ads', 'top'],
  latestAds: ['ads', 'latest'],
  homePageAds: ['ads', 'homepage'],
  browseAds: (filters: AdFilters) => ['ads', 'browse', filters],
  searchAds: (query: string, filters?: AdFilters) => ['ads', 'search', query, filters],
  adDetails: (id: number) => ['ads', 'details', id],

  // Categories
  homeCategories: ['categories', 'home'],
  subcategories: (categoryId: number) => ['categories', 'subcategories', categoryId],
  brands: (categoryId: number, subcategoryId?: number) => ['brands', categoryId, subcategoryId],

  // Locations
  districts: ['locations', 'districts'],
  cities: (districtId: number) => ['locations', 'cities', districtId],

  // Banners
  topBottomBanners: ['banners', 'top-bottom'],
  superAdsBanners: ['banners', 'super-ads'],
  topAdsBanners: ['banners', 'top-ads'],

  // User
  currentUser: ['user', 'current'],
};

// Ads hooks
export const useSuperAds = () => {
  return useQuery({
    queryKey: queryKeys.superAds,
    queryFn: async () => {
      const response = await adsApi.getSuperAds();
      return response.data;
    },
  });
};

export const useTopAds = () => {
  return useQuery({
    queryKey: queryKeys.topAds,
    queryFn: async () => {
      const response = await adsApi.getTopAds();
      return response.data;
    },
  });
};

export const useLatestAds = () => {
  return useQuery({
    queryKey: queryKeys.latestAds,
    queryFn: async () => {
      const response = await adsApi.getLatestAds();
      return response.data;
    },
  });
};

export const useHomePageAds = () => {
  return useQuery({
    queryKey: queryKeys.homePageAds,
    queryFn: async () => {
      const response = await adsApi.getHomePageAds();
      return response.data;
    },
  });
};

export const useBrowseAds = (filters: AdFilters) => {
  return useInfiniteQuery({
    queryKey: queryKeys.browseAds(filters),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await adsApi.browseAds({ ...filters, page: pageParam });
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.current_page < lastPage.last_page) {
        return lastPage.current_page + 1;
      }
      return undefined;
    },
  });
};

export const useSearchAds = (query: string, filters?: AdFilters) => {
  return useInfiniteQuery({
    queryKey: queryKeys.searchAds(query, filters),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await adsApi.searchAds(query, { ...filters, page: pageParam });
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.current_page < lastPage.last_page) {
        return lastPage.current_page + 1;
      }
      return undefined;
    },
    enabled: query.length >= 2,
  });
};

export const useAdDetails = (adId: number) => {
  return useQuery({
    queryKey: queryKeys.adDetails(adId),
    queryFn: async () => {
      const response = await adsApi.getAdDetails(adId);
      return response.data;
    },
    enabled: adId > 0,
  });
};

export const usePostAd = () => {
  return useMutation({
    mutationFn: adsApi.postAd,
  });
};

// Categories hooks
export const useHomeCategories = () => {
  return useQuery({
    queryKey: queryKeys.homeCategories,
    queryFn: async () => {
      const response = await categoriesApi.getHomeCategories();
      return response.data;
    },
  });
};

export const useSubcategories = (categoryId: number) => {
  return useQuery({
    queryKey: queryKeys.subcategories(categoryId),
    queryFn: async () => {
      const response = await categoriesApi.getSubcategories(categoryId);
      return response.data;
    },
    enabled: categoryId > 0,
  });
};

export const useBrands = (categoryId: number, subcategoryId?: number) => {
  return useQuery({
    queryKey: queryKeys.brands(categoryId, subcategoryId),
    queryFn: async () => {
      const response = await categoriesApi.getBrands(categoryId, subcategoryId);
      return response.data;
    },
    enabled: categoryId > 0,
  });
};

// Locations hooks
export const useDistricts = () => {
  return useQuery({
    queryKey: queryKeys.districts,
    queryFn: async () => {
      const response = await locationsApi.getDistricts();
      return response.data;
    },
  });
};

export const useCities = (districtId: number) => {
  return useQuery({
    queryKey: queryKeys.cities(districtId),
    queryFn: async () => {
      const response = await locationsApi.getCitiesByDistrict(districtId);
      return response.data;
    },
    enabled: districtId > 0,
  });
};

// Banners hooks
export const useTopBottomBanners = () => {
  return useQuery({
    queryKey: queryKeys.topBottomBanners,
    queryFn: async () => {
      const response = await bannersApi.getTopBottomBanners();
      return response.data;
    },
  });
};

export const useSuperAdsBanners = () => {
  return useQuery({
    queryKey: queryKeys.superAdsBanners,
    queryFn: async () => {
      const response = await bannersApi.getSuperAdsBanners();
      return response.data;
    },
  });
};

export const useTopAdsBanners = () => {
  return useQuery({
    queryKey: queryKeys.topAdsBanners,
    queryFn: async () => {
      const response = await bannersApi.getTopAdsBanners();
      return response.data;
    },
  });
};

// Related Ads hook
export const useRelatedAds = (adId: number) => {
  return useQuery({
    queryKey: ['ads', 'related', adId],
    queryFn: async () => {
      const response = await adsApi.getRelatedAds(adId);
      return response.data;
    },
    enabled: adId > 0,
  });
};

// Create Ad mutation
export const useCreateAd = () => {
  return useMutation({
    mutationFn: adsApi.createAd,
  });
};

// Packages hook
export const usePackages = () => {
  return useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const response = await adsApi.getPackages();
      return response.data;
    },
  });
};

// Membership Plans hook
export const useMembershipPlans = () => {
  return useQuery({
    queryKey: ['membership', 'plans'],
    queryFn: async () => {
      const response = await authApi.getMembershipPlans();
      return response.data;
    },
  });
};

// User hooks
export const useCurrentUser = () => {
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: async () => {
      const response = await authApi.getUser();
      return response.data;
    },
  });
};

// Update Profile mutation
export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: authApi.updateProfile,
  });
};

// Change Password mutation
export const useChangePassword = () => {
  return useMutation({
    mutationFn: authApi.changePassword,
  });
};
