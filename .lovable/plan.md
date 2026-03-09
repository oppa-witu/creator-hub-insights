
## Plan: Add Create Record Functionality

### Overview
Add an "Add" button with a form dialog to each data page, allowing users to create new records directly without CSV import.

### Implementation

**1. Create Reusable `AddRecordDialog` Component**
- New file: `src/components/AddRecordDialog.tsx`
- Similar structure to `EditDeleteActions` but for creating records
- Props: `fields` (FieldConfig[]), `entityName`, `onCreate` callback, `defaultValues` (optional)
- Dialog with form fields generated from FieldConfig, Save/Cancel buttons
- Loading state and toast notifications

**2. Add Single-Record Create Methods to DataContext**
- Add `addCreator(item)`, `addRevenueEntry(item)`, `addBrandDeal(item)`, `addContentMetric(item)` methods
- Each inserts a single record and updates local state

**3. Update Each Page**

| Page | Add Button Location | Fields |
|------|---------------------|--------|
| CreatorManagement | Header next to Import/Export | Name, Platform, Followers, Tier, Contract Status, Monthly Revenue |
| RevenueTracker | Header next to Import/Export | Creator, Month, Brand Deals, Platform Ads, Other |
| BrandDeals | Filter bar area | Brand, Creator, Value, Stage, Date |
| ContentPerformance | Header next to Import/Export | Creator, Platform, Views, Engagement Rate, Posts, Month |

### Technical Details

- Reuse existing `FieldConfig` type from `EditDeleteActions`
- Default values for select fields (first option) and numbers (0)
- Revenue total auto-calculated from components
- Creator avatar auto-generated from name initials
- Form validation: required text fields cannot be empty
