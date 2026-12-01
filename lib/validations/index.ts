import { z } from 'zod';

// ==========================================
// AUTH SCHEMAS
// ==========================================

export const LoginSchema = z.object({
  identifier: z
    .string()
    .min(3, 'Username or Email must be at least 3 characters')
    .max(100, 'Identifier is too long')
    .trim(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password is too long'),
  rememberMe: z.boolean().optional().default(true),
  // Honeypot field (must be empty to pass)
  website_hp: z.string().max(0, 'Bot submission rejected').optional(),
});

export const RegisterSchema = z.object({
  email: z
    .string()
    .email('Please provide a valid email address')
    .max(100, 'Email is too long')
    .toLowerCase()
    .trim(),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain alphanumeric characters and underscores')
    .toLowerCase()
    .trim(),
  name: z
    .string()
    .max(100, 'Name is too long')
    .optional()
    .transform((val) => (val ? val.trim().replace(/[<>]/g, '') : undefined)),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  website_hp: z.string().max(0, 'Bot submission rejected').optional(),
});

export const VerifyCodeSchema = z.object({
  email: z.string().email('Please provide a valid email address').toLowerCase().trim().optional(),
  code: z
    .string()
    .regex(/^\d{6}$/, 'Verification code must be exactly 6 digits')
    .optional(),
  token: z.string().min(10, 'Invalid verification token format').optional(),
  type: z.enum(['EMAIL_VERIFICATION', 'PASSWORD_RESET', 'TWO_FACTOR']).optional().default('EMAIL_VERIFICATION'),
}).refine((data) => data.code || data.token, {
  message: 'Either a 6-digit verification code or token is required',
});

export const ResendVerificationSchema = z.object({
  email: z.string().email('Valid email address is required').toLowerCase().trim().optional(),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Please enter a registered email address').toLowerCase().trim(),
  code: z
    .string()
    .regex(/^\d{6}$/, 'Code must be 6 digits')
    .optional(),
  newPassword: z
    .string()
    .min(6, 'New password must be at least 6 characters')
    .max(128, 'Password cannot exceed 128 characters')
    .optional(),
  website_hp: z.string().max(0, 'Bot submission rejected').optional(),
});

// ==========================================
// PRICE ALERT & TRACKING SCHEMAS
// ==========================================

export const CreateAlertSchema = z.object({
  productId: z.string().min(1, 'Product ID is required').trim(),
  targetPrice: z
    .coerce
    .number()
    .positive('Target price must be greater than zero')
    .max(10000000, 'Target price exceeds maximum threshold'),
  email: z.string().email('Valid email address is required').toLowerCase().trim().optional(),
});

export const TrackProductSchema = z.object({
  productId: z.string().min(1, 'Product ID is required').trim(),
  targetPrice: z.coerce.number().positive().optional(),
  alertEnabled: z.boolean().optional().default(true),
});

// ==========================================
// SEARCH & AFFILIATE SCHEMAS
// ==========================================

export const SearchQuerySchema = z.object({
  q: z
    .string()
    .max(100, 'Search query cannot exceed 100 characters')
    .transform((val) => val.trim().replace(/[\x00-\x1F\x7F<>]/g, ''))
    .optional(),
  category: z.string().max(50).optional(),
  brand: z.string().max(50).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  sort: z.enum(['relevance', 'price_asc', 'price_desc', 'newest']).optional().default('relevance'),
});

export const AffiliateConvertSchema = z.object({
  url: z
    .string()
    .url('Please provide a valid URL')
    .max(2048, 'URL exceeds maximum length of 2048 characters')
    .trim(),
});

// ==========================================
// ADMIN SCHEMAS
// ==========================================

export const StoreToggleSchema = z.object({
  storeId: z.string().min(1, 'Store ID is required'),
  status: z.enum(['ACTIVE', 'DEGRADED', 'OFFLINE']).optional(),
  affiliateEnabled: z.boolean().optional(),
});

export const AdminConfigSchema = z.object({
  storeId: z.string().min(1),
  network: z.string().min(1).max(50),
  trackingTemplate: z.string().min(1).max(500),
  subIdParam: z.string().min(1).max(50).default('subid'),
});
