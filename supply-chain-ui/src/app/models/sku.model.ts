export interface SkuUpload {
  id: number;
  storeId: string;
  skuId: string;
  skuName: string;
  commodity: string | null;
  brand: string | null;
  supplier: string | null;
  uom: string | null;
  category: string | null;
}

export interface SkuMapping {
  skuId: string;
  skuName: string;
  inferredCommodity: string | null;
  confidence: 'high' | 'medium' | 'low';
  brand: string | null;
  supplier: string | null;
  uom: string | null;
  category: string | null;
}

export interface ConfirmationResponse {
  mappings: SkuMapping[];
  unmatched: any[];
  totalRows: number;
  matchedRows: number;
}
