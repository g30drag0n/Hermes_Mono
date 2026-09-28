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
  'Aluminum', 'Cardboard', 'Chemicals', 'Copper', 'Fuel',
  'Lubricants', 'Lumber', 'Natural Gas', 'Nylon', 'Paper',
  'Polypropylene', 'Resin', 'Rubber', 'Semiconductors', 'Steel',
];

// ── Mock SKU catalog (37 SKUs across 10 categories) ──────────────
const MOCK_SKUS: SkuUpload[] = [
  // Raw Metals — Steel
  { id: 1,  storeId: 'facility-001', skuId: 'SKU-10010', skuName: 'Hot Rolled Steel Coil 48" Wide',      commodity: 'Steel',          brand: null,                    supplier: 'Nucor Corporation',              uom: 'COIL', category: 'Raw Metals' },
  { id: 2,  storeId: 'facility-001', skuId: 'SKU-10011', skuName: 'Cold Rolled Steel Sheet 4x8 Gr50',   commodity: 'Steel',          brand: null,                    supplier: 'Steel Technologies LLC',         uom: 'SHEET', category: 'Raw Metals' },
  { id: 3,  storeId: 'facility-001', skuId: 'SKU-10012', skuName: 'Steel Round Bar 1" Dia x 12\'',      commodity: 'Steel',          brand: null,                    supplier: 'Metals USA',                     uom: 'BAR',  category: 'Raw Metals' },
  // Raw Metals — Aluminum
  { id: 4,  storeId: 'facility-001', skuId: 'SKU-10020', skuName: 'Aluminum Sheet 1/8" 4x8',            commodity: 'Aluminum',       brand: null,                    supplier: 'Alcoa Corporation',              uom: 'SHEET', category: 'Raw Metals' },
  { id: 5,  storeId: 'facility-001', skuId: 'SKU-10021', skuName: 'Aluminum T-Slot Extrusion 8\'',      commodity: 'Aluminum',       brand: '80/20',                 supplier: '80/20 Inc.',                     uom: 'EA',   category: 'Raw Metals' },
  // Raw Metals — Copper
  { id: 6,  storeId: 'facility-001', skuId: 'SKU-10030', skuName: 'Copper Wire 10 AWG 500ft Spool',     commodity: 'Copper',         brand: 'Belden',                supplier: 'Belden Inc.',                    uom: 'SPOOL', category: 'Raw Metals' },
  { id: 7,  storeId: 'facility-001', skuId: 'SKU-10031', skuName: 'Copper Tube 1/2" OD 20ft',           commodity: 'Copper',         brand: null,                    supplier: 'Mueller Industries',             uom: 'EA',   category: 'Raw Metals' },
  // Resins & Plastics
  { id: 8,  storeId: 'facility-001', skuId: 'SKU-20010', skuName: 'HDPE Pellets Natural 50lb Bag',      commodity: 'Resin',          brand: null,                    supplier: 'LyondellBasell Industries',      uom: 'BAG',  category: 'Plastics' },
  { id: 9,  storeId: 'facility-001', skuId: 'SKU-20011', skuName: 'LDPE Film Grade Pellets 50lb',       commodity: 'Resin',          brand: null,                    supplier: 'ExxonMobil Chemical',            uom: 'BAG',  category: 'Plastics' },
  { id: 10, storeId: 'facility-001', skuId: 'SKU-20012', skuName: 'PVC Compound Rigid Grade 25lb',      commodity: 'Resin',          brand: null,                    supplier: 'Westlake Chemical Corp.',        uom: 'BAG',  category: 'Plastics' },
  { id: 11, storeId: 'facility-001', skuId: 'SKU-20013', skuName: 'Polypropylene Homopolymer 50lb',     commodity: 'Polypropylene',  brand: null,                    supplier: 'ExxonMobil Chemical',            uom: 'BAG',  category: 'Plastics' },
  { id: 12, storeId: 'facility-001', skuId: 'SKU-20014', skuName: 'Nylon 6/6 Pellets 55lb',             commodity: 'Nylon',          brand: null,                    supplier: 'BASF Corporation',               uom: 'BAG',  category: 'Plastics' },
  // Lubricants
  { id: 13, storeId: 'facility-001', skuId: 'SKU-30010', skuName: 'Industrial Gear Oil ISO 220 5gal',   commodity: 'Lubricants',     brand: 'Mobil',                 supplier: 'ExxonMobil Lubricants',          uom: 'GAL',  category: 'Lubricants' },
  { id: 14, storeId: 'facility-001', skuId: 'SKU-30011', skuName: 'Hydraulic Fluid ISO 46 55gal',       commodity: 'Lubricants',     brand: 'Shell Tellus',          supplier: 'Shell Lubricants',               uom: 'GAL',  category: 'Lubricants' },
  // Chemicals
  { id: 15, storeId: 'facility-001', skuId: 'SKU-30020', skuName: 'Isopropyl Alcohol 99% 55gal',        commodity: 'Chemicals',      brand: null,                    supplier: 'Univar Solutions',               uom: 'GAL',  category: 'Chemicals' },
  { id: 16, storeId: 'facility-001', skuId: 'SKU-30021', skuName: 'Sodium Hydroxide 50% 330gal',        commodity: 'Chemicals',      brand: null,                    supplier: 'Olin Corporation',               uom: 'GAL',  category: 'Chemicals' },
  { id: 17, storeId: 'facility-001', skuId: 'SKU-30022', skuName: 'Acetone Industrial Grade 55gal',     commodity: 'Chemicals',      brand: null,                    supplier: 'Univar Solutions',               uom: 'GAL',  category: 'Chemicals' },
  // Packaging
  { id: 18, storeId: 'facility-001', skuId: 'SKU-40010', skuName: 'Corrugated Box 12x10x8 Bndl/25',    commodity: 'Cardboard',      brand: null,                    supplier: 'WestRock Company',               uom: 'BNDL', category: 'Packaging' },
  { id: 19, storeId: 'facility-001', skuId: 'SKU-40011', skuName: 'Corrugated Box 18x14x12 Bndl/25',   commodity: 'Cardboard',      brand: null,                    supplier: 'International Paper',            uom: 'BNDL', category: 'Packaging' },
  { id: 20, storeId: 'facility-001', skuId: 'SKU-40012', skuName: 'Heavy Duty Box 24x18x18 Bndl/25',   commodity: 'Cardboard',      brand: null,                    supplier: 'Pratt Industries',               uom: 'BNDL', category: 'Packaging' },
  // Fasteners (Steel commodity)
  { id: 21, storeId: 'facility-001', skuId: 'SKU-50010', skuName: 'Hex Bolt M10x50 Gr8.8 Box/100',     commodity: 'Steel',          brand: 'Würth',                 supplier: 'Würth Group',                    uom: 'BOX',  category: 'Fasteners' },
  { id: 22, storeId: 'facility-001', skuId: 'SKU-50011', skuName: 'Hex Nut M10 Zinc Plated Box/100',   commodity: 'Steel',          brand: 'Fastenal',              supplier: 'Fastenal Company',               uom: 'BOX',  category: 'Fasteners' },
  { id: 23, storeId: 'facility-001', skuId: 'SKU-50012', skuName: 'Self-Tap Screw #8x1/2 Box/500',     commodity: 'Steel',          brand: 'ITW',                   supplier: 'Illinois Tool Works',            uom: 'BOX',  category: 'Fasteners' },
  // Semiconductors & Electronics
  { id: 24, storeId: 'facility-001', skuId: 'SKU-60010', skuName: 'MCU 32-bit STM32F4 Reel/250',       commodity: 'Semiconductors', brand: 'STMicro',               supplier: 'STMicroelectronics',             uom: 'REEL', category: 'Electronics' },
  { id: 25, storeId: 'facility-001', skuId: 'SKU-60011', skuName: 'MOSFET N-Ch 60V 20A Reel/800',      commodity: 'Semiconductors', brand: 'Vishay',                supplier: 'Vishay Intertechnology',         uom: 'REEL', category: 'Electronics' },
  { id: 26, storeId: 'facility-001', skuId: 'SKU-60012', skuName: 'Cap 100uF 25V Electrolytic Reel/500', commodity: 'Semiconductors', brand: 'Murata',              supplier: 'Murata Manufacturing Co.',       uom: 'REEL', category: 'Electronics' },
  // Rubber & Seals
  { id: 27, storeId: 'facility-001', skuId: 'SKU-70010', skuName: 'V-Belt A48 (Each)',                  commodity: 'Rubber',         brand: 'Gates',                 supplier: 'Gates Corporation',              uom: 'EA',   category: 'Rubber & Seals' },
  { id: 28, storeId: 'facility-001', skuId: 'SKU-70011', skuName: 'O-Ring Assortment Kit 325pc',        commodity: 'Rubber',         brand: 'Parker',                supplier: 'Parker Hannifin Corp.',          uom: 'KIT',  category: 'Rubber & Seals' },
  // Lumber
  { id: 29, storeId: 'facility-001', skuId: 'SKU-80010', skuName: 'Douglas Fir 2x4x8\' Stud',          commodity: 'Lumber',         brand: null,                    supplier: 'Weyerhaeuser Company',           uom: 'EA',   category: 'Lumber' },
  { id: 30, storeId: 'facility-001', skuId: 'SKU-80011', skuName: 'Plywood 3/4" 4x8 Sheet',            commodity: 'Lumber',         brand: null,                    supplier: 'Georgia-Pacific LLC',            uom: 'SHEET', category: 'Lumber' },
  { id: 31, storeId: 'facility-001', skuId: 'SKU-80012', skuName: 'OSB Board 7/16" 4x8 Sheet',         commodity: 'Lumber',         brand: null,                    supplier: 'LP Building Products',           uom: 'SHEET', category: 'Lumber' },
  // Fuel
  { id: 32, storeId: 'facility-001', skuId: 'SKU-90010', skuName: 'Diesel Fuel #2 55gal Drum',         commodity: 'Fuel',           brand: null,                    supplier: 'World Fuel Services',            uom: 'GAL',  category: 'Fuel & Energy' },
  { id: 33, storeId: 'facility-001', skuId: 'SKU-90011', skuName: 'Propane Industrial 33lb Cylinder',  commodity: 'Natural Gas',    brand: null,                    supplier: 'AmeriGas Partners',              uom: 'CYL',  category: 'Fuel & Energy' },
  // Paper & Labels
  { id: 34, storeId: 'facility-001', skuId: 'SKU-90020', skuName: 'Thermal Label 4x6" Roll/250',       commodity: 'Paper',          brand: 'Brady',                 supplier: 'Brady Corporation',              uom: 'ROLL', category: 'Paper & Labels' },
  { id: 35, storeId: 'facility-001', skuId: 'SKU-90021', skuName: 'Kraft Paper Roll 48"x900\'',        commodity: 'Paper',          brand: null,                    supplier: 'Uline',                          uom: 'ROLL', category: 'Paper & Labels' },
  // Unmatched — parts the AI couldn't confidently assign
  { id: 36, storeId: 'facility-001', skuId: 'SKU-99010', skuName: 'Anti-Static Foam Sheet 2"x24"x48"', commodity: null,            brand: 'Tekni-Plex',            supplier: 'Tekni-Plex Inc.',                uom: 'SHEET', category: 'Packaging Inserts' },
  { id: 37, storeId: 'facility-001', skuId: 'SKU-99011', skuName: 'Cable Tie Assortment Bag/250',      commodity: null,             brand: 'HellermannTyton',       supplier: 'HellermannTyton',                uom: 'BAG',  category: 'Hardware' },
];

// ── Mock alert log (10 alerts, newest first) ─────────────────────
// Headline format: "[Prefix] — [COMMODITY] [description]"
// parseCommodity() extracts the first word after the em dash (—).
const MOCK_ALERTS: AlertLog[] = [
  {
    id: 1,
    storeId: 'facility-001',
    skuId: 'SKU-20010',
    headline: 'Supply Alert — Resin ethylene cracker outage at Port Arthur facility constrains Gulf Coast HDPE supply',
    suggestions: JSON.stringify([
      'Pre-order 4–6 weeks of HDPE safety stock from secondary resin distributors before spot prices escalate.',
      'Notify production planning of the potential HDPE shortage; flag SKU-20010 and SKU-20011 as at-risk.',
      'Request a price-hold on open purchase orders from LyondellBasell through end of Q3.',
    ]),
    sentAt: '2026-06-14T08:22:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 2,
    storeId: 'facility-001',
    skuId: 'SKU-60010',
    headline: 'Supply Alert — Semiconductors Taiwan Strait shipping delays extend IC component lead times by 3–5 weeks',
    suggestions: JSON.stringify([
      'Assess current MCU safety stock levels and build 8–12 weeks of buffer inventory immediately.',
      'Contact STMicroelectronics regional rep to confirm on-hand availability and alternate part qualification status.',
      'Begin evaluation of pin-compatible MCUs from alternate suppliers as a risk hedge.',
    ]),
    sentAt: '2026-06-13T14:05:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 3,
    storeId: 'facility-001',
    skuId: 'SKU-10010',
    headline: 'Supply Alert — Steel blast furnace maintenance delay in Indiana reduces hot-rolled coil output through Q3',
    suggestions: JSON.stringify([
      'Pre-purchase 6–8 weeks of hot-rolled coil inventory at current spot pricing before mill-level tightening.',
      'Confirm open orders with Nucor are locked at contract pricing; escalate any at-risk POs to procurement lead.',
      'Identify secondary service center capacity (Steel Technologies, Metals USA) for spot buys if primary allocation is cut.',
    ]),
    sentAt: '2026-06-12T09:47:00Z',
    useful: null,
    actionTaken: null,
  },
  {
    id: 4,
    storeId: 'facility-001',
    skuId: 'SKU-80010',
    headline: 'Supply Alert — Lumber BC wildfire smoke event shuts two major sawmill operations in British Columbia',
    suggestions: JSON.stringify([
      'Accelerate Q3 lumber purchases to capture current pricing before regional mill disruption propagates to spot markets.',
      'Identify secondary lumber suppliers in the US Pacific Northwest or US South as contingency sources.',
      'Alert project management of a potential 2–3 week delivery delay on lumber-dependent construction timelines.',
    ]),
    sentAt: '2026-06-10T11:30:00Z',
    useful: true,
    actionTaken: 'Ordered extra inventory',
  },
  {
    id: 5,
    storeId: 'facility-001',
    skuId: 'SKU-10020',
    headline: 'Supply Alert — Aluminum Pacific Northwest smelter power curtailment reduces regional ingot availability by ~15%',
    suggestions: JSON.stringify([
      'Source spot aluminum sheet from Midwestern service centers to offset reduced Pacific Northwest supply.',
      'Confirm whether the current Alcoa contract includes allocation protection under force-majeure scenarios.',
      'Review near-term part designs for opportunities to substitute with steel or composite alternatives.',
    ]),
    sentAt: '2026-06-08T07:15:00Z',
    useful: true,
    actionTaken: 'Found alternative supplier',
  },
  {
    id: 6,
    storeId: 'facility-001',
    skuId: 'SKU-10030',
    headline: 'Supply Alert — Copper Chilean mine strike enters day 12; Antofagasta port concentrate exports halted',
    suggestions: JSON.stringify([
      'Pre-purchase copper wire and tube inventory for 4–6 weeks at current pricing before spot increases land.',
      'Check LME copper futures; consider hedging open copper exposure if the strike extends beyond 30 days.',
      'Notify electrical subcontractors and wiring harness suppliers of potential price escalation.',
    ]),
    sentAt: '2026-06-05T16:00:00Z',
    useful: true,
    actionTaken: 'Ordered extra inventory',
  },
  {
    id: 7,
    storeId: 'facility-001',
    skuId: 'SKU-30020',
    headline: 'Supply Alert — Chemicals Gulf Coast production shutdown during Hurricane Beryl track reduces IPA and acetone supply',
    suggestions: JSON.stringify([
      'Issue 90-day purchase orders on IPA and acetone immediately to secure pre-storm inventory at contract pricing.',
      'Identify domestic alternative chemical distributors in the Midwest and mid-Atlantic as backup sourcing.',
      'Alert manufacturing operations of a potential 1–2 week chemical supply gap if the shutdown extends.',
    ]),
    sentAt: '2026-06-02T10:20:00Z',
    useful: true,
    actionTaken: 'Notified procurement team',
  },
  {
    id: 8,
    storeId: 'facility-001',
    skuId: 'SKU-90010',
    headline: 'Supply Alert — Fuel Gulf Coast refinery turnaround season drives diesel spot price premium of 12 cents per gallon',
    suggestions: JSON.stringify([
      'No immediate sourcing action required — seasonal turnaround premium expected to normalize by end of month.',
      'Consider pre-purchasing diesel contracts if fleet operations exceed 50,000 gallons per month.',
      'Monitor EIA weekly petroleum report for sustained price signals before escalating to procurement action.',
    ]),
    sentAt: '2026-05-29T13:45:00Z',
    useful: false,
    actionTaken: null,
  },
  {
    id: 9,
    storeId: 'facility-001',
    skuId: 'SKU-40010',
    headline: 'Supply Alert — Cardboard OCC recovered fiber index rises 22% following Northeast recycling program disruptions',
    suggestions: JSON.stringify([
      'Advance Q3 corrugated box orders by 3–4 weeks to lock in current pricing before box plant surcharges take effect.',
      'Evaluate packaging redesign opportunities to reduce material weight or switch to alternative formats.',
      'Notify warehouse and shipping teams of the potential cardboard cost increase in the monthly operations review.',
    ]),
    sentAt: '2026-05-25T09:00:00Z',
    useful: true,
    actionTaken: 'Adjusted order quantity',
  },
  {
    id: 10,
    storeId: 'facility-001',
    skuId: 'SKU-20013',
    headline: 'Supply Alert — Polypropylene planned maintenance at Bayport TX facility reduces PP resin output for 3 weeks',
    suggestions: JSON.stringify([
      'No immediate action needed — maintenance is scheduled and most distributors are carrying buffer stock.',
      'Confirm with ExxonMobil Chemical that open POs are protected from allocation cuts during the window.',
      'Monitor polypropylene spot pricing; escalate if spot exceeds contract price by more than 5%.',
    ]),
    sentAt: '2026-05-22T08:30:00Z',
    useful: false,
    actionTaken: null,
  },
];
