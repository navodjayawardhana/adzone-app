import { create } from 'zustand';
import type { PostAdFormData, Category, SubCategory, District, City, Package } from '@/types';

export type PostAdStep = 'category' | 'details' | 'images' | 'package' | 'payment';

interface AdDetails {
  title?: string;
  description?: string;
  price?: number;
  condition?: string;
  district_id?: number;
  brand_id?: number;
  year?: number;
  negotiable?: boolean;
}

interface PostAdState {
  // Current step
  currentStep: PostAdStep;
  completedSteps: PostAdStep[];

  // Form data
  formData: Partial<PostAdFormData>;
  adDetails: AdDetails;
  images: string[];

  // Selected entities
  selectedCategory: Category | null;
  selectedSubcategory: SubCategory | null;
  selectedDistrict: District | null;
  selectedCity: City | null;
  selectedPackage: Package | null;

  // UI state
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setCurrentStep: (step: PostAdStep) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  setFormData: (data: Partial<PostAdFormData>) => void;
  setAdDetails: (details: AdDetails) => void;
  setSelectedCategory: (category: Category | null) => void;
  setSelectedSubcategory: (subcategory: SubCategory | null) => void;
  setSelectedDistrict: (district: District | null) => void;
  setSelectedCity: (city: City | null) => void;
  setSelectedPackage: (pkg: Package | null) => void;
  setImages: (images: string[]) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setError: (error: string | null) => void;
  resetForm: () => void;
  canGoToStep: (step: PostAdStep) => boolean;
}

const stepOrder: PostAdStep[] = ['category', 'details', 'images', 'package', 'payment'];

const initialFormData: Partial<PostAdFormData> = {
  condition: 'used',
  pricing_type: 'negotiable',
  post_type: 'sale',
};

export const usePostAdStore = create<PostAdState>((set, get) => ({
  currentStep: 'category',
  completedSteps: [],
  formData: initialFormData,
  adDetails: {},
  images: [],
  selectedCategory: null,
  selectedSubcategory: null,
  selectedDistrict: null,
  selectedCity: null,
  selectedPackage: null,
  isSubmitting: false,
  error: null,

  setCurrentStep: (step) => {
    set({ currentStep: step });
  },

  goToNextStep: () => {
    const { currentStep, completedSteps } = get();
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex < stepOrder.length - 1) {
      const newCompletedSteps = completedSteps.includes(currentStep)
        ? completedSteps
        : [...completedSteps, currentStep];
      set({
        currentStep: stepOrder[currentIndex + 1],
        completedSteps: newCompletedSteps,
      });
    }
  },

  goToPreviousStep: () => {
    const { currentStep } = get();
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      set({ currentStep: stepOrder[currentIndex - 1] });
    }
  },

  setFormData: (data) => {
    set((state) => ({
      formData: { ...state.formData, ...data },
    }));
  },

  setAdDetails: (details) => {
    set((state) => ({
      adDetails: { ...state.adDetails, ...details },
      formData: { ...state.formData, ...details },
    }));
  },

  setSelectedCategory: (category) => {
    set((state) => ({
      selectedCategory: category,
      selectedSubcategory: null, // Reset subcategory when category changes
      formData: {
        ...state.formData,
        category_id: category?.id,
        subcategory_id: undefined,
      },
    }));
  },

  setSelectedSubcategory: (subcategory) => {
    set((state) => ({
      selectedSubcategory: subcategory,
      formData: {
        ...state.formData,
        subcategory_id: subcategory?.id,
      },
    }));
  },

  setSelectedDistrict: (district) => {
    set((state) => ({
      selectedDistrict: district,
      selectedCity: null, // Reset city when district changes
      formData: {
        ...state.formData,
        district_id: district?.id,
        city_id: undefined,
      },
    }));
  },

  setSelectedCity: (city) => {
    set((state) => ({
      selectedCity: city,
      formData: {
        ...state.formData,
        city_id: city?.id,
      },
    }));
  },

  setSelectedPackage: (pkg) => {
    set((state) => ({
      selectedPackage: pkg,
      formData: {
        ...state.formData,
        package_id: pkg?.id,
      },
    }));
  },

  setImages: (images) => {
    set((state) => ({
      images,
      formData: {
        ...state.formData,
        main_image: images[0],
        images,
      },
    }));
  },

  setIsSubmitting: (isSubmitting) => {
    set({ isSubmitting });
  },

  setError: (error) => {
    set({ error });
  },

  resetForm: () => {
    set({
      currentStep: 'category',
      completedSteps: [],
      formData: initialFormData,
      adDetails: {},
      images: [],
      selectedCategory: null,
      selectedSubcategory: null,
      selectedDistrict: null,
      selectedCity: null,
      selectedPackage: null,
      isSubmitting: false,
      error: null,
    });
  },

  canGoToStep: (step) => {
    const { completedSteps, currentStep } = get();
    const stepIndex = stepOrder.indexOf(step);
    const currentIndex = stepOrder.indexOf(currentStep);

    // Can always go back
    if (stepIndex < currentIndex) return true;

    // Can go forward only if previous steps are completed
    const previousSteps = stepOrder.slice(0, stepIndex);
    return previousSteps.every((s) => completedSteps.includes(s));
  },
}));

export default usePostAdStore;
