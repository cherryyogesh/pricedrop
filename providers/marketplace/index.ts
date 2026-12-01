import { MarketplaceProvider } from './provider.interface';
import { DevProviderAdapter } from './dev-adapter';
import { AmazonProvider, FlipkartProvider, CromaProvider, RelianceProvider } from './providers';

const providerMap: Record<string, MarketplaceProvider> = {
  dev: new DevProviderAdapter(),
  amazon: new AmazonProvider(),
  flipkart: new FlipkartProvider(),
  croma: new CromaProvider(),
  reliance: new RelianceProvider(),
};

export function getMarketplaceProvider(key: string): MarketplaceProvider {
  return providerMap[key.toLowerCase()] || providerMap.dev;
}

export function getAllProviders(): MarketplaceProvider[] {
  return Object.values(providerMap);
}
