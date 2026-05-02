import { create } from 'zustand';
import type { AdFilters, Category, District } from '@/types';

interface AdsState {
  // Filters
  filters: AdFilters;
  searchQuery: string;

  // Cached data for selectors
  categories: Category[];
  districts: District[];

  // UI State
  selectedCategoryId: number | null;
  selectedDistrictId: number | null;

  // Actions
  setFilters: (filters: Partial<AdFilters>) => void;
  resetFilters: () => void;
  setSearchQuery: (query: string) => void;
  setCategories: (categories: Category[]) => void;
  setDistricts: (districts: District[]) => void;
  setSelectedCategory: (categoryId: number | null) => void;
  setSelectedDistrict: (districtId: number | null) => void;
}

const defaultFilters: AdFilters = {
  page: 1,
  per_page: 20,
  sort_by: 'latest',
};

export const useAdsStore = create<AdsState>((set, get) => ({
  filters: defaultFilters,
  searchQuery: '',
  categories: [],
  districts: [],
  selectedCategoryId: null,
  selectedDistrictId: null,

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  resetFilters: () => {
    set({
      filters: defaultFilters,
      searchQuery: '',
      selectedCategoryId: null,
      selectedDistrictId: null,
    });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setCategories: (categories) => {
    set({ categories });
  },

  setDistricts: (districts) => {
    set({ districts });
  },

  setSelectedCategory: (categoryId) => {
    set((state) => ({
      selectedCategoryId: categoryId,
      filters: {
        ...state.filters,
        category_id: categoryId || undefined,
        subcategory_id: undefined, // Reset subcategory when category changes
        page: 1,
      },
    }));
  },

  setSelectedDistrict: (districtId) => {
    set((state) => ({
      selectedDistrictId: districtId,
      filters: {
        ...state.filters,
        district_id: districtId || undefined,
        city_id: undefined, // Reset city when district changes
        page: 1,
      },
    }));
  },
}));

export default useAdsStore;
