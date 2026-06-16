import { HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';
import { AlertLog } from '../models/alert.model';
import { SkuUpload } from '../models/sku.model';

function isDevSession(): boolean {
  return localStorage.getItem('sc_token') === 'dev-bypass-token';
}

function respond<T>(body: T) {
  return of(new HttpResponse<T>({ status: 200, body }));
}

export function mockDataInterceptor(req: HttpRequest<unknown>, next: HttpHandlerFn) {
  if (!isDevSession()) return next(req);

  const { method, url } = req;

  if (method === 'GET'  && /\/api\/admin\/alerts\//.test(url))        return respond(MOCK_ALERTS);
  if (method === 'GET'  && /\/api\/onboarding\/.*\/skus$/.test(url))  return respond(MOCK_SKUS);
  if (method === 'GET'  && /\/api\/admin\/commodities/.test(url))      return respond({ commodities: MOCK_COMMODITY_LIST });
  if (method === 'POST' && /\/api\/feedback\//.test(url))              return respond({ success: true });

  return next(req);
}

// ── Commodity reference list (for upload page) ───────────────────
const MOCK_COMMODITY_LIST: string[] = [
  'Apples', 'Avocados', 'Bananas', 'Beef', 'Butter', 'Cheese',
  'Chicken', 'Coffee', 'Corn', 'Eggs', 'Lettuce', 'Milk',
  'Olive Oil', 'Orange Juice', 'Pork', 'Rice', 'Salmon',
  'Soybeans', 'Sugar', 'Tomatoes', 'Wheat',
];

// ── Mock SKU catalog (37 SKUs across 9 categories) ───────────────
const MOCK_SKUS: SkuUpload[] = [
  // Produce — Tomatoes
  { id: 1,  storeId: 'store-001', skuId: 'SKU-10041', skuName: 'Beefsteak Tomatoes 1lb',          commodity: 'Tomatoes',     brand: null,                   supplier: 'Fresh Farms Co.',            uom: 'LB',    category: 'Produce' },
  { id: 2,  storeId: 'store-001', skuId: 'SKU-10042', skuName: 'Roma Tomatoes 2lb Bag',            commodity: 'Tomatoes',     brand: null,                   supplier: 'Fresh Farms Co.',            uom: 'BAG',   category: 'Produce' },
  { id: 3,  storeId: 'store-001', skuId: 'SKU-10043', skuName: 'Cherry Tomatoes 1pt',              commodity: 'Tomatoes',     brand: 'Little Gems',          supplier: 'Little Gems Organics',       uom: 'PT',    category: 'Produce' },
  // Produce — Lettuce
  { id: 4,  storeId: 'store-001', skuId: 'SKU-10050', skuName: 'Iceberg Lettuce Head',             commodity: 'Lettuce',      brand: null,                   supplier: 'Valley Green LLC',           uom: 'EA',    category: 'Produce' },
  { id: 5,  storeId: 'store-001', skuId: 'SKU-10051', skuName: 'Romaine Hearts 3pk',               commodity: 'Lettuce',      brand: 'Earthbound Farm',      supplier: 'Earthbound Farm',            uom: 'PK',    category: 'Produce' },
  // Produce — Avocados
  { id: 6,  storeId: 'store-001', skuId: 'SKU-10060', skuName: 'Hass Avocados 4ct',                commodity: 'Avocados',     brand: null,                   supplier: 'Calavo Growers',             uom: 'CT',    category: 'Produce' },
  { id: 7,  storeId: 'store-001', skuId: 'SKU-10061', skuName: 'Organic Avocado Each',             commodity: 'Avocados',     brand: 'Organic Valley',       supplier: 'Calavo Growers',             uom: 'EA',    category: 'Produce' },
  // Produce — Bananas & Apples
  { id: 8,  storeId: 'store-001', skuId: 'SKU-10070', skuName: 'Cavendish Bananas 3lb',            commodity: 'Bananas',      brand: 'Dole',                 supplier: 'Dole Food Company',          uom: 'LB',    category: 'Produce' },
  { id: 9,  storeId: 'store-001', skuId: 'SKU-10071', skuName: 'Organic Bananas Loose',            commodity: 'Bananas',      brand: null,                   supplier: 'Dole Food Company',          uom: 'LB',    category: 'Produce' },
  { id: 10, storeId: 'store-001', skuId: 'SKU-10080', skuName: 'Gala Apples 3lb Bag',              commodity: 'Apples',       brand: null,                   supplier: 'Stemilt Growers',            uom: 'BAG',   category: 'Produce' },
  { id: 11, storeId: 'store-001', skuId: 'SKU-10081', skuName: 'Honeycrisp Apples 2lb',            commodity: 'Apples',       brand: null,                   supplier: 'Stemilt Growers',            uom: 'LB',    category: 'Produce' },
  // Dairy — Milk
  { id: 12, storeId: 'store-001', skuId: 'SKU-20010', skuName: 'Whole Milk 1 Gallon',              commodity: 'Milk',         brand: 'Horizon Organic',      supplier: 'Dean Foods',                 uom: 'GAL',   category: 'Dairy' },
  { id: 13, storeId: 'store-001', skuId: 'SKU-20011', skuName: '2% Reduced Fat Milk 1gal',         commodity: 'Milk',         brand: 'Darigold',             supplier: 'Dean Foods',                 uom: 'GAL',   category: 'Dairy' },
  { id: 14, storeId: 'store-001', skuId: 'SKU-20012', skuName: 'Oat Milk Original 64oz',           commodity: null,           brand: 'Oatly',                supplier: 'Oatly AB',                   uom: 'FL OZ', category: 'Dairy Alternatives' },
  // Dairy — Butter & Cheese
  { id: 15, storeId: 'store-001', skuId: 'SKU-20020', skuName: 'Unsalted Butter 1lb',              commodity: 'Butter',       brand: 'Kerrygold',            supplier: 'Ornua Co-op',                uom: 'LB',    category: 'Dairy' },
  { id: 16, storeId: 'store-001', skuId: 'SKU-20021', skuName: 'Salted Butter 4 Sticks',           commodity: 'Butter',       brand: 'Land O Lakes',         supplier: 'Land O Lakes Inc.',          uom: 'PK',    category: 'Dairy' },
  { id: 17, storeId: 'store-001', skuId: 'SKU-20030', skuName: 'Sharp Cheddar Block 8oz',          commodity: 'Cheese',       brand: 'Tillamook',            supplier: 'Tillamook County Creamery',  uom: 'OZ',    category: 'Dairy' },
  { id: 18, storeId: 'store-001', skuId: 'SKU-20031', skuName: 'Shredded Mozzarella 16oz',         commodity: 'Cheese',       brand: 'Sargento',             supplier: 'Sargento Foods',             uom: 'OZ',    category: 'Dairy' },
  { id: 19, storeId: 'store-001', skuId: 'SKU-20032', skuName: 'Grated Parmesan 8oz',              commodity: 'Cheese',       brand: null,                   supplier: 'BelGioioso Cheese',          uom: 'OZ',    category: 'Dairy' },
  // Dairy — Eggs
  { id: 20, storeId: 'store-001', skuId: 'SKU-20040', skuName: 'Large Grade A Eggs 12ct',          commodity: 'Eggs',         brand: null,                   supplier: 'Cal-Maine Foods',            uom: 'DZ',    category: 'Dairy' },
  { id: 21, storeId: 'store-001', skuId: 'SKU-20041', skuName: 'Free Range Eggs 18ct',             commodity: 'Eggs',         brand: "Pete and Gerry's",     supplier: 'NestFresh Eggs',             uom: 'CT',    category: 'Dairy' },
  { id: 22, storeId: 'store-001', skuId: 'SKU-20042', skuName: 'Organic Pasture Raised Eggs 12ct', commodity: 'Eggs',         brand: 'Vital Farms',          supplier: 'Vital Farms',                uom: 'DZ',    category: 'Dairy' },
  // Meat & Seafood
  { id: 23, storeId: 'store-001', skuId: 'SKU-30010', skuName: 'Ground Beef 80/20 1lb',            commodity: 'Beef',         brand: null,                   supplier: 'JBS USA LLC',                uom: 'LB',    category: 'Meat & Seafood' },
  { id: 24, storeId: 'store-001', skuId: 'SKU-30011', skuName: 'Lean Ground Beef 93/7 1lb',        commodity: 'Beef',         brand: "Laura's Lean",         supplier: 'JBS USA LLC',                uom: 'LB',    category: 'Meat & Seafood' },
  { id: 25, storeId: 'store-001', skuId: 'SKU-30020', skuName: 'Boneless Chicken Breast 2lb',      commodity: 'Chicken',      brand: null,                   supplier: 'Tyson Foods',                uom: 'LB',    category: 'Meat & Seafood' },
  { id: 26, storeId: 'store-001', skuId: 'SKU-30021', skuName: 'Chicken Thighs Bone-In 2.5lb',     commodity: 'Chicken',      brand: 'Perdue',               supplier: 'Perdue Farms',               uom: 'LB',    category: 'Meat & Seafood' },
  { id: 27, storeId: 'store-001', skuId: 'SKU-30030', skuName: 'Atlantic Salmon Fillet 1lb',       commodity: 'Salmon',       brand: null,                   supplier: 'Mowi ASA',                   uom: 'LB',    category: 'Meat & Seafood' },
  // Bakery & Grains
  { id: 28, storeId: 'store-001', skuId: 'SKU-40010', skuName: 'All-Purpose Flour 5lb',            commodity: 'Wheat',        brand: 'King Arthur',          supplier: 'King Arthur Baking Co.',     uom: 'LB',    category: 'Bakery & Grains' },
  { id: 29, storeId: 'store-001', skuId: 'SKU-40011', skuName: 'Whole Wheat Bread Flour 5lb',      commodity: 'Wheat',        brand: 'Gold Medal',           supplier: 'General Mills',              uom: 'LB',    category: 'Bakery & Grains' },
  { id: 30, storeId: 'store-001', skuId: 'SKU-40020', skuName: 'Long Grain White Rice 5lb',        commodity: 'Rice',         brand: "Uncle Ben's",          supplier: 'Mars Food US',               uom: 'LB',    category: 'Bakery & Grains' },
  { id: 31, storeId: 'store-001', skuId: 'SKU-40021', skuName: 'Jasmine Rice 10lb Bag',            commodity: 'Rice',         brand: 'Mahatma',              supplier: 'American Rice Inc.',         uom: 'BAG',   category: 'Bakery & Grains' },
  // Oils & Beverages
  { id: 32, storeId: 'store-001', skuId: 'SKU-50010', skuName: 'Extra Virgin Olive Oil 16.9oz',    commodity: 'Olive Oil',    brand: 'California Olive Ranch', supplier: 'California Olive Ranch',   uom: 'FL OZ', category: 'Oils & Condiments' },
  { id: 33, storeId: 'store-001', skuId: 'SKU-50011', skuName: 'Pure Olive Oil 32oz',              commodity: 'Olive Oil',    brand: 'Bertolli',             supplier: 'Deoleo USA',                 uom: 'FL OZ', category: 'Oils & Condiments' },
  { id: 34, storeId: 'store-001', skuId: 'SKU-60010', skuName: 'Orange Juice 52oz No Pulp',        commodity: 'Orange Juice', brand: 'Tropicana',            supplier: 'PepsiCo Inc.',               uom: 'FL OZ', category: 'Beverages' },
  { id: 35, storeId: 'store-001', skuId: 'SKU-60011', skuName: 'Orange Juice 59oz Original',       commodity: 'Orange Juice', brand: 'Simply Orange',        supplier: 'Coca-Cola Company',          uom: 'FL OZ', category: 'Beverages' },
  { id: 36, storeId: 'store-001', skuId: 'SKU-70010', skuName: 'Ground Coffee Medium Roast 12oz',  commodity: 'Coffee',       brand: 'Folgers',              supplier: 'J.M. Smucker Co.',           uom: 'OZ',    category: 'Beverages' },
  { id: 37, storeId: 'store-001', skuId: 'SKU-70011', skuName: 'Whole Bean Dark Roast 32oz',       commodity: 'Coffee',       brand: 'Starbucks',            supplier: 'Starbucks Corp.',            uom: 'OZ',    category: 'Beverages' },
  // Unmatched — SKUs the AI couldn't confidently assign
  { id: 38, storeId: 'store-001', skuId: 'SKU-80010', skuName: 'Sea Salt Kettle Chips 8oz',        commodity: null,           brand: 'Kettle Brand',         supplier: 'Campbell Soup Company',      uom: 'OZ',    category: 'Snacks' },
  { id: 39, storeId: 'store-001', skuId: 'SKU-80011', skuName: 'Plain Greek Yogurt 32oz',          commodity: null,           brand: 'Chobani',              supplier: 'Chobani LLC',                uom: 'OZ',    category: 'Dairy' },
];

// ── Mock alert log (10 alerts, newest first) ─────────────────────
// Headline format: "[Prefix] — [COMMODITY] [description]"
// parseCommodity() extracts the first word after the em dash (—).
const MOCK_ALERTS: AlertLog[] = [
  {
    id: 1,
    storeId: 'store-001',
    skuId: 'SKU-10060',
    headline: 'Supply Alert — Avocados harvest shortfall in Michoacán reduces forward availability by ~30%',
    suggestions: JSON.stringify([
      'Pre-order 3–4 weeks of safety stock from your primary distributor before constraints reach retail.',
      'Request a price-lock extension from Calavo Growers on open purchase orders through end of June.',
      'Flag SKU-10060 and SKU-10061 for potential out-of-stock risk starting Jun 28 — alert category managers.',
    ]),
    sentAt: '2026-06-14T08:22:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 2,
    storeId: 'store-001',
    skuId: 'SKU-20040',
    headline: 'Supply Alert — Eggs HPAI detection at major Iowa facility may constrain regional shell egg supply',
    suggestions: JSON.stringify([
      'Increase SKU-20040 safety stock by 15–20% ahead of potential regional allocation.',
      'Identify a secondary egg supplier outside the affected Iowa production cluster as a contingency.',
      'Monitor USDA daily flock report; restrict promotional featuring until supply picture clarifies.',
    ]),
    sentAt: '2026-06-13T14:05:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 3,
    storeId: 'store-001',
    skuId: 'SKU-30020',
    headline: 'Supply Alert — Chicken avian influenza outbreak expands to three additional Midwest counties',
    suggestions: JSON.stringify([
      'Expect 5–10% spot price increase on boneless chicken breast within 2 weeks based on comparable 2024 event.',
      'Front-load Q3 chicken orders at current contract pricing before distributor surcharges apply.',
      'Consider temporary substitution promotions on pork or plant-based protein SKUs to manage margin.',
    ]),
    sentAt: '2026-06-12T09:47:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 4,
    storeId: 'store-001',
    skuId: 'SKU-70010',
    headline: 'Supply Alert — Coffee Brazilian frost event projected to damage up to 12% of Arabica crop forecast',
    suggestions: JSON.stringify([
      'Lock in Q3/Q4 green coffee contracts at current futures prices before harvest estimates are revised downward.',
      'Review private-label coffee supplier exposure — confirm whether their sourcing is Brazil-heavy.',
      'Prepare consumer-facing messaging on any retail price adjustments if farmgate costs exceed 8% increase.',
    ]),
    sentAt: '2026-06-10T11:30:00Z',
    useful: true,
    actionTaken: 'Ordered extra inventory',
  },
  {
    id: 5,
    storeId: 'store-001',
    skuId: 'SKU-10050',
    headline: 'Supply Alert — Lettuce voluntary recall issued for Arizona Yuma growing region due to E. coli risk',
    suggestions: JSON.stringify([
      'Remove SKU-10050 (Iceberg) and SKU-10051 (Romaine) from shelves immediately pending confirmation of lot numbers.',
      'Source emergency replacement supply from California Salinas Valley growers outside the affected zone.',
      'Issue shelf signage and update store website; monitor FDA advisory for affected date codes.',
    ]),
    sentAt: '2026-06-08T07:15:00Z',
    useful: true,
    actionTaken: 'Found alternative supplier',
  },
  {
    id: 6,
    storeId: 'store-001',
    skuId: 'SKU-40010',
    headline: 'Supply Alert — Wheat severe drought conditions in Kansas winter wheat belt threaten June harvest yields',
    suggestions: JSON.stringify([
      'Pre-purchase flour inventory for 6–8 weeks at current pricing before millers adjust contract rates.',
      'Review bakery supplier agreements — most have force-majeure clauses that may allow price renegotiation.',
      'Evaluate whether store-brand bread pricing needs adjustment if input costs rise more than 10%.',
    ]),
    sentAt: '2026-06-05T16:00:00Z',
    useful: true,
    actionTaken: 'Ordered extra inventory',
  },
  {
    id: 7,
    storeId: 'store-001',
    skuId: 'SKU-10041',
    headline: 'Supply Alert — Tomatoes extended rainfall in Florida delays June harvest by an estimated 2–3 weeks',
    suggestions: JSON.stringify([
      'Notify category managers of expected tomato supply gap beginning Jun 15 through approximately Jul 1.',
      'Temporarily source vine-ripened tomatoes from California to maintain shelf fill during the delay.',
      'Consider increasing SKU-10042 (Roma) order quantities — Roma supplieres in Mexico are unaffected.',
    ]),
    sentAt: '2026-06-02T10:20:00Z',
    useful: true,
    actionTaken: 'Notified buying team',
  },
  {
    id: 8,
    storeId: 'store-001',
    skuId: 'SKU-30030',
    headline: 'Supply Alert — Salmon Norwegian sea lice treatment cycle forecast to reduce Q2 Atlantic harvest volume',
    suggestions: JSON.stringify([
      'Expect 5–8% spot price premium on fresh Atlantic salmon through late June; factor into weekly ad planning.',
      'Evaluate Chilean or Canadian farmed salmon as a short-term price hedge.',
      'Communicate potential margin compression to seafood department buyer.',
    ]),
    sentAt: '2026-05-29T13:45:00Z',
    useful: false,
    actionTaken: null,
  },
  {
    id: 9,
    storeId: 'store-001',
    skuId: 'SKU-20010',
    headline: 'Supply Alert — Milk USDA feed cost index rises 8% — farmgate price increase likely within 60 days',
    suggestions: JSON.stringify([
      'Model retail price pass-through scenarios at +4% and +7% fluid milk cost increases.',
      'Notify dairy buyer of expected farmgate price revision and review contract floor pricing with Dean Foods.',
      'Consider advancing next order cycle by one week to capture current pricing before adjustments.',
    ]),
    sentAt: '2026-05-25T09:00:00Z',
    useful: true,
    actionTaken: 'Notified buying team',
  },
  {
    id: 10,
    storeId: 'store-001',
    skuId: 'SKU-30010',
    headline: 'Supply Alert — Beef cattle disease quarantine in Texas panhandle lifted; disruption risk averted',
    suggestions: JSON.stringify([
      'No immediate procurement action required — quarantine lifted after 72 hours with no spread confirmed.',
      'Resume normal ground beef order cadence; spot prices expected to normalize within the week.',
      'File this event in your supplier risk log for JBS USA with a 30-day monitoring note.',
    ]),
    sentAt: '2026-05-22T08:30:00Z',
    useful: false,
    actionTaken: null,
  },
];
