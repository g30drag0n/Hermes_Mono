# Business Context

## Problem

Restaurant operators manage complex produce supply chains with no real-time disruption
intelligence. They currently:
- Monitor commodity news manually
- React to price spikes after they happen
- Make gut decisions on forward buying without data
- Lose margin to spoilage and emergency sourcing

A single good alert (e.g. frost warning in Salinas Valley before romaine prices spike)
can save a regional restaurant chain thousands of dollars in a single purchasing decision.

---

## Solution

Supply chain intelligence platform that:
1. Ingests news, weather, and agriculture feeds
2. Extracts commodity/region/disruption signals via LLM
3. Maps disruptions to a restaurant's specific ingredients and menu items
4. Fires actionable alerts with decision suggestions before prices spike

---

## Target Customer

**Primary:** Regional restaurant chains, 5-50 locations
**Geography:** St. Louis, MO initially
**Decision maker:** F&B Director, VP of Operations, Owner/Operator
**Key targets:**
- Panera Bread (HQ in St. Louis — Fortune 500, complex produce supply chain)
- Lion's Choice (St. Louis regional chain)
- Regional restaurant groups
- Hospital/university dining services

**Why regional chains over independents:**
- Stable businesses (independents fail at ~60% in year one)
- Multiple locations justify higher contract value
- Decision makers have real budget authority
- Complex enough supply chains to feel the pain

---

## Competitive Landscape

No direct competitor at SKU/ingredient level for mid-market restaurants.
Existing tools are either:
- Generic commodity news (Bloomberg, Reuters) — not mapped to specific ingredients
- Enterprise supply chain platforms (SAP, Oracle) — too expensive, too complex
- Distributor tools (Sysco) — focused on ordering, not disruption intelligence

---

## Moat

1. **Canonical layer** — hand-curated domain knowledge, months to build correctly
2. **Ingredient mapping** — proprietary per-customer data, compounds with each onboard
3. **Menu item layer** — maps disruptions to revenue impact, restaurant-specific
4. **Confirmation feedback loop** — user corrections improve canonical over time
5. **Distributor partnership (future)** — Sysco/US Foods data + distribution channel
6. **Sensor data (future)** — proprietary field/cold chain data

---

## Pricing

| Segment | Price |
|---------|-------|
| Pilot (first 2-3 customers) | Free, 90 days |
| Post-pilot base | $500/month |
| Per location | $75-100/month |
| Example: 10-location chain | $1,250/month |
| Example: 25-location chain | $2,375/month |

**Revenue targets:**
- 6 months: $2,000 MRR (1 paying chain)
- 12 months: $15,000 MRR (5 paying chains)
- 24 months: $75,000 MRR (15 paying chains)

---

## Go-To-Market

**Phase 1 — Direct sales, St. Louis**
- LinkedIn outreach to F&B Directors and VP Operations at regional chains
- Missouri Restaurant Association events
- Walk-in approach to identify pain before pitching solution
- Pre-load target restaurant's ingredient list from website/menu before demo

**Phase 2 — Case studies and expansion**
- Use pilot customer testimonials to open doors at larger chains
- Expand to adjacent markets (Kansas City, Chicago)
- Missouri Grocers/Restaurant Association referrals

**Phase 3 — Distributor partnership**
- Approach Sysco or US Foods regional reps
- Offer as value-added service to their restaurant customers
- Revenue share model

---

## Demo Strategy

Before any meeting:
1. Pull target restaurant's menu from their website
2. Identify top produce-heavy menu items
3. Load ingredients into system manually
4. Generate real alerts from recent feed data
5. Show up with: "Here's what happened to your Caesar Salad ingredients last week"

That demo is worth more than any pitch deck.

---

## Legal Note

Current employer is Save a Lot corporate (grocery chain). Project pivoted from grocery
to restaurant to reduce IP overlap. Consult employment attorney regarding:
- IP assignment clause coverage
- Conflict of interest disclosure requirements
- Non-compete applicability
- Whether to disclose or wait until departure

Build only on personal equipment and personal time. Do not use any Save a Lot
proprietary information, systems, or data.

---

## Hardware Vision (Long Term)

Extend ingestion layer with proprietary sensor data:
- Field sensors (soil moisture, temperature, crop health cameras)
- Cold chain sensors in distribution trucks
- Distribution center inventory sensors

Near-term path: partner with existing platforms before building hardware:
- John Deere Operations Center (field data)
- Sensitech (cold chain data)
- Performance Food Group (order/delivery data)

Proprietary sensor data transforms the product from SaaS tool to infrastructure —
data that doesn't exist anywhere else and can't be replicated without physical hardware.
Data licensing to commodity traders and hedge funds becomes a major revenue stream.
