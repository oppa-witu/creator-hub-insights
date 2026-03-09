

## Plan: Add Search & Filter to Brand Deals and Content Performance

### Brand Deals (`BrandDeals.tsx`)
- Add search input filtering by brand name or creator name
- Add stage filter dropdown (All / Prospecting / Pitched / Negotiating / Closed)
- Add creator filter dropdown (unique creators from data)
- Use `useState` + `useMemo` to filter `brandDeals` before grouping by stage
- Update export to use filtered data
- Show empty state per column when no deals match

### Content Performance (`ContentPerformance.tsx`)
- Add search input filtering by creator name
- Add platform filter dropdown (All / YouTube / TikTok / Instagram)
- Use `useState` + `useMemo` to filter before sorting
- Update export to use filtered data
- Show empty state row when no results match

### UI Pattern
- Match the existing filter bar style from Creator Management (flex row with Input + Select dropdowns, responsive wrapping)

