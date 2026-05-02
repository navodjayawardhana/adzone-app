// API Response types
export interface ApiResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
}

// User types
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  profile_image?: string;
  district_id?: number;
  city_id?: number;
  company?: string;
  website?: string;
  birthday?: string;
  post_code?: string;
  country?: string;
  created_at: string;
  updated_at: string;
}

// Auth types
export interface LoginRequest {
  email?: string;
  phone?: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

export interface SocialLoginRequest {
  provider: 'google' | 'facebook';
  access_token: string;
}

// Category types
export interface Category {
  id: number;
  name: string;
  url: string;
  image?: string;
  icon?: string;
  ads_count?: number;
  subcategories?: SubCategory[];
}

export interface SubCategory {
  id: number;
  name: string;
  url: string;
  category_id: number;
  image?: string;
  ads_count?: number;
}

// Location types
export interface District {
  id: number;
  name: string;
  cities?: City[];
}

export interface City {
  id: number;
  name: string;
  district_id: number;
}

// Ad types
export interface Ad {
  id: number;
  title: string;
  description: string;
  price: number;
  pricing_type: 'fixed' | 'negotiable';
  price_period?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  condition: 'new' | 'used';
  post_type: 'sale' | 'rent' | 'booking';
  category_id: number;
  subcategory_id: number;
  district_id: number;
  city_id: number;
  user_id: number;
  status: 'active' | 'pending' | 'expired' | 'rejected';
  ad_type: 'free' | 'top' | 'super' | 'urgent';
  views_count: number;
  main_image: string;
  images?: AdImage[];
  user?: User;
  category?: Category;
  subcategory?: SubCategory;
  district?: District;
  city?: City;
  additional_fields?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface AdImage {
  id: number;
  ad_id: number;
  image: string;
  is_main: boolean;
}

export interface AdListItem {
  id: number;
  title: string;
  price: number;
  pricing_type: 'fixed' | 'negotiable';
  main_image: string;
  district?: { name: string };
  city?: { name: string };
  ad_type: 'free' | 'top' | 'super' | 'urgent';
  created_at: string;
}

// Banner types
export interface Banner {
  id: number;
  title?: string;
  image: string;
  link?: string;
  position: 'top' | 'bottom' | 'super' | 'top_ads';
  is_active: boolean;
}

// Package types
export interface Package {
  id: number;
  name: string;
  type: 'free' | 'top' | 'super' | 'urgent' | 'jump_up';
  price: number;
  duration_days: number;
  description?: string;
  features?: string[];
}

// Brand/Model types (for vehicles)
export interface Brand {
  id: number;
  name: string;
  category_id: number;
  models?: Model[];
}

export interface Model {
  id: number;
  name: string;
  brand_id: number;
}

// Form types for posting ads
export interface PostAdFormData {
  // Step 1: Category
  category_id: number;
  subcategory_id: number;

  // Step 2: Details
  title: string;
  description: string;
  price: number;
  pricing_type: 'fixed' | 'negotiable';
  price_period?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  condition: 'new' | 'used';
  post_type: 'sale' | 'rent' | 'booking';
  district_id: number;
  city_id: number;
  phone: string;
  additional_fields?: Record<string, unknown>;

  // Step 3: Images
  main_image?: string;
  images?: string[];

  // Step 4: Package
  package_id?: number;
}

// Search/Filter types
export interface AdFilters {
  category_id?: number;
  subcategory_id?: number;
  district_id?: number;
  city_id?: number;
  min_price?: number;
  max_price?: number;
  condition?: 'new' | 'used';
  post_type?: 'sale' | 'rent' | 'booking';
  sort_by?: 'latest' | 'price_low' | 'price_high';
  search?: string;
  page?: number;
  per_page?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// Membership types
export interface MembershipPlan {
  id: number;
  name: string;
  price: number;
  duration_months: number;
  ads_per_month: number;
  voucher_cost: number;
  features?: string[];
}

export interface UserMembership {
  id: number;
  user_id: number;
  plan_id: number;
  plan: MembershipPlan;
  start_date: string;
  expiry_date: string;
  voucher_code?: string;
  is_active: boolean;
}
