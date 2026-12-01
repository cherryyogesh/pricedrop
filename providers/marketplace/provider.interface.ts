export interface ProviderProductResult {
  externalId: string;
  title: string;
  brand: string;
  model?: string;
  sku?: string;
  upc?: string;
  category?: string;
  description?: string;
  thumbnail: string;
  images: string[];
  rating?: number;
  reviewCount?: number;
  specs?: Record<string, string>;
  canonicalUrl: string;
  price: number;
  originalPrice?: number;
  currency: string;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK' | 'LIMITED' | 'UNKNOWN';
  deliveryEstimate?: string;
  seller?: string;
}

export interface ProviderHealthStatus {
  status: 'HEALTHY' | 'DEGRADED' | 'OFFLINE' | 'NOT_CONFIGURED';
  latencyMs: number;
  lastChecked: Date;
  error?: string;
}

export interface MarketplaceProvider {
  name: string;
  slug: string;
  
  identifyProduct(url: string): Promise<{ identified: boolean; externalId?: string; error?: string }>;
  
  getProduct(externalId: string): Promise<ProviderProductResult | null>;
  
  searchProducts(query: string): Promise<ProviderProductResult[]>;
  
  getProviderHealth(): Promise<ProviderHealthStatus>;
}
