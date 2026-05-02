import { z } from 'zod';

// Schema for post ad details form
export const postAdDetailsSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be less than 2000 characters'),
  price: z.string().min(1, 'Please enter a price'),
  condition: z.enum(['new', 'used', 'reconditioned']).default('used'),
  district_id: z.number().min(1, 'Please select a location'),
  brand_id: z.number().optional(),
  year: z.string().optional(),
  negotiable: z.boolean().default(false),
});

export type PostAdDetailsForm = z.infer<typeof postAdDetailsSchema>;

export const postAdStep1Schema = z.object({
  category_id: z.number().min(1, 'Please select a category'),
  subcategory_id: z.number().min(1, 'Please select a subcategory'),
});

export const postAdStep2Schema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z
    .string()
    .min(20, 'Description must be at least 20 characters')
    .max(5000, 'Description must be less than 5000 characters'),
  price: z
    .number()
    .min(0, 'Price must be a positive number')
    .max(999999999, 'Price is too high'),
  pricing_type: z.enum(['fixed', 'negotiable']),
  price_period: z.enum(['daily', 'weekly', 'monthly', 'yearly']).optional(),
  condition: z.enum(['new', 'used']),
  post_type: z.enum(['sale', 'rent', 'booking']),
  district_id: z.number().min(1, 'Please select a district'),
  city_id: z.number().min(1, 'Please select a city'),
  phone: z.string().regex(/^(\+94|0)?[0-9]{9}$/, 'Invalid phone number'),
});

export const postAdStep3Schema = z.object({
  main_image: z.string().min(1, 'Please upload a main image'),
  images: z.array(z.string()).max(10, 'Maximum 10 images allowed').optional(),
});

export const postAdStep4Schema = z.object({
  package_id: z.number().optional(),
});

export const postAdFullSchema = postAdStep1Schema
  .merge(postAdStep2Schema)
  .merge(postAdStep3Schema)
  .merge(postAdStep4Schema);

export type PostAdStep1Data = z.infer<typeof postAdStep1Schema>;
export type PostAdStep2Data = z.infer<typeof postAdStep2Schema>;
export type PostAdStep3Data = z.infer<typeof postAdStep3Schema>;
export type PostAdStep4Data = z.infer<typeof postAdStep4Schema>;
export type PostAdFullData = z.infer<typeof postAdFullSchema>;
