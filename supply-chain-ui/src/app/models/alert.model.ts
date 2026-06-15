export interface SkuMatch {
  storeId: string;
  skuId: string;
  skuName: string;
  commodity: string;
}

export interface ProductBundleMatch {
  bundleId: string;
  bundleName: string;
  affectedSkuIds: string[];
}

export interface AlertLog {
  id: number;
  storeId: string;
  skuId: string;
  headline: string;
  suggestions: string;
  sentAt: string;
  useful?: boolean | null;
  actionTaken?: string | null;
}
