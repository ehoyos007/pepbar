# Pepbar - Peptide Management Companion

## Project Overview

Pepbar is a mobile-first web application for tracking and managing peptide protocols. Think of it as a specialized medication tracker designed specifically for peptides, which require reconstitution (mixing powder with water) and precise dosing calculations.

### Core Value Proposition
- **Track** active peptide protocols with dosing history
- **Calculate** reconstitution and injection volumes automatically
- **Plan** dosing schedules with reminders
- **Discover** peptide stacks based on personal health goals

---

## Tech Stack

### Frontend
- **Framework:** React 18+ with functional components and hooks
- **Styling:** Tailwind CSS (utility-first)
- **Icons:** Lucide React
- **State Management:** React useState/useReducer (local state for MVP, consider Zustand for scaling)
- **Routing:** React Router v6 (when expanding beyond single-page)

### Backend (Future Implementation)
- **Database:** Supabase (PostgreSQL) - aligns with developer's existing tooling
- **Authentication:** Supabase Auth
- **API:** Supabase client SDK or REST endpoints
- **Notifications:** n8n workflows for scheduled reminders (integrates with developer's automation expertise)

### Build Tools
- **Bundler:** Vite
- **Package Manager:** npm or pnpm

---

## Application Architecture

### State Structure

```javascript
// Main application state
{
  activeTab: 'home' | 'log' | 'recon' | 'survey' | 'plan',
  
  // Survey wizard state
  surveyStep: 0 | 1 | 2,
  surveyData: {
    age: string,
    weight: string,
    goals: string[],        // ['Fat Loss', 'Recovery', etc.]
    experience: 'beginner' | 'intermediate' | 'advanced'
  },
  
  // Reconstitution calculator state
  reconData: {
    peptideAmount: string,  // mg of peptide powder
    waterAmount: string,    // mL of bacteriostatic water
    desiredDose: string     // mcg per injection
  }
}
```

### Navigation Flow

```
┌─────────────────────────────────────────────────┐
│                   HOME (Hub)                     │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌────────┐ │
│  │   Log   │ │  Recon  │ │  Plan   │ │ Survey │ │
│  └────┬────┘ └────┬────┘ └────┬────┘ └───┬────┘ │
└───────┼──────────┼──────────┼────────────┼──────┘
        ▼          ▼          ▼            ▼
   ┌────────┐ ┌────────┐ ┌────────┐ ┌──────────────┐
   │Peptide │ │Dose    │ │Daily   │ │ Step 0: Info │
   │List    │ │Calc    │ │Schedule│ │ Step 1: Goals│
   │+ CRUD  │ │        │ │        │ │ Step 2: Recs │
   └────────┘ └────────┘ └────────┘ └──────────────┘
```

---

## Feature Specifications

### 1. Home Screen (`renderHome`)
- App branding and welcome message
- 2x2 grid of navigation cards with icons
- Each card shows feature name + brief status/description
- Medical disclaimer banner at bottom

### 2. Peptide Log (`renderLog`)
**Purpose:** Track active peptides and dosing history

**Current (MVP):**
- Display list of active peptides with static sample data
- Show: name, dose, frequency, last taken timestamp
- "Add New" button (UI only)
- "Log dose now" action per peptide

**Future Enhancements:**
- Full CRUD operations with database persistence
- Dose history timeline
- Notes per dose (injection site, side effects)
- Photo attachments for vial tracking
- Inventory management (vials remaining, expiration dates)

**Data Model:**
```javascript
{
  id: string,
  name: string,           // e.g., "BPC-157"
  dose: string,           // e.g., "250mcg"
  frequency: string,      // e.g., "2x daily"
  status: 'active' | 'paused' | 'completed',
  startDate: Date,
  reconstitutionDetails: {
    peptideAmount: number,  // mg
    waterAmount: number,    // mL
    concentration: number   // calculated mg/mL
  },
  doseHistory: [{
    timestamp: Date,
    dose: string,
    notes?: string
  }]
}
```

### 3. Reconstitution Calculator (`renderRecon`)
**Purpose:** Calculate injection volumes from reconstitution parameters

**Inputs:**
- Peptide amount (mg) - total powder in vial
- Bacteriostatic water (mL) - amount added to reconstitute
- Desired dose (mcg) - target dose per injection

**Calculations:**
```javascript
const concentration = peptideAmount / waterAmount;        // mg per mL
const volumeNeeded = (desiredDose / 1000) / concentration; // mL needed (convert mcg to mg)
const syringeUnits = volumeNeeded * 100;                  // insulin syringe units (100 units = 1mL)
```

**Output Display:**
- Concentration: X.XX mg/mL
- Volume needed: X.XXX mL
- **Primary result:** "Draw XX units on insulin syringe"

**UI Notes:**
- Input validation for positive numbers
- Helper text explaining mcg to mg conversion
- Tips section on sterile technique and storage

### 4. Survey/Recommendation Wizard (`renderSurvey`)
**Purpose:** Generate personalized peptide stack recommendations

**Step 0 - Basic Info:**
- Age (number input)
- Weight in lbs (number input)
- Experience level (select: beginner/intermediate/advanced)
- Validation: all fields required before proceeding

**Step 1 - Goal Selection:**
- Multi-select grid of 8 goal options:
  - Fat Loss, Muscle Gain, Recovery, Anti-Aging
  - Joint Health, Skin Health, Sleep Quality, Cognitive Function
- Toggle selection with visual feedback
- At least one goal required

**Step 2 - Results:**
- Display personalized recommendations based on goals
- Each recommendation shows: peptide name + reason/benefit
- Medical disclaimer
- "Start Over" reset button

**Recommendation Logic:**
```javascript
const recommendationRules = {
  'Fat Loss': [
    { name: 'Semaglutide', reason: 'Appetite suppression and metabolic enhancement' },
    { name: 'AOD-9604', reason: 'Fat metabolism and weight loss' }
  ],
  'Muscle Gain': [
    { name: 'Ipamorelin + CJC-1295', reason: 'Growth hormone secretion for muscle growth' }
  ],
  'Recovery': [
    { name: 'BPC-157', reason: 'Tissue repair and healing' },
    { name: 'TB-500', reason: 'Recovery and inflammation reduction' }
  ],
  'Joint Health': [
    { name: 'BPC-157', reason: 'Tissue repair and healing' },
    { name: 'TB-500', reason: 'Recovery and inflammation reduction' }
  ],
  'Anti-Aging': [
    { name: 'GHK-Cu', reason: 'Collagen production and skin health' }
  ],
  'Skin Health': [
    { name: 'GHK-Cu', reason: 'Collagen production and skin health' }
  ],
  'Sleep Quality': [
    { name: 'DSIP', reason: 'Delta sleep-inducing peptide for improved sleep' }
  ],
  'Cognitive Function': [
    { name: 'Semax', reason: 'Neuroprotective and cognitive enhancement' },
    { name: 'Selank', reason: 'Anxiolytic and cognitive support' }
  ]
};
```

### 5. Dosing Schedule/Planner (`renderPlan`)
**Purpose:** Daily schedule view with dose tracking

**Current (MVP):**
- "Today's Schedule" section
- List of pending/completed doses
- "Mark Done" button per scheduled dose
- Placeholder for full calendar view

**Future Enhancements:**
- Full calendar integration
- Push notification reminders (via n8n webhook)
- Recurring schedule templates
- Cycle planning (on/off periods)

---

## Component Structure

```
src/
├── components/
│   ├── Pepbar.jsx              # Main app container
│   ├── screens/
│   │   ├── HomeScreen.jsx
│   │   ├── LogScreen.jsx
│   │   ├── ReconScreen.jsx
│   │   ├── SurveyScreen.jsx
│   │   └── PlanScreen.jsx
│   ├── ui/
│   │   ├── Card.jsx
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   └── Badge.jsx
│   └── shared/
│       ├── Disclaimer.jsx
│       └── BackButton.jsx
├── hooks/
│   ├── useReconCalculator.js
│   └── useSurvey.js
├── utils/
│   ├── calculations.js         # Reconstitution math
│   └── recommendations.js      # Goal-to-peptide mapping
├── data/
│   ├── peptides.js             # Peptide database/reference
│   └── goals.js                # Goal options
└── styles/
    └── index.css               # Tailwind imports
```

---

## Styling Guidelines

### Color Palette
- **Primary:** Blue-600 (`#2563EB`) - buttons, active states, branding
- **Success:** Green-500 - completed items, active badges
- **Warning:** Yellow-50/200/800 - disclaimer backgrounds
- **Background:** Gradient from blue-50 to indigo-100

### Component Patterns
- Cards: `bg-white rounded-lg shadow` with optional colored left border
- Buttons: `bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700`
- Inputs: `w-full p-3 border rounded-lg`
- Selected state: `border-blue-500 bg-blue-50`

### Responsive Approach
- Mobile-first design
- Max width container: `max-w-2xl mx-auto`
- Grid columns: `grid-cols-2` for navigation cards

---

## Development Phases

### Phase 1: MVP (Current State)
- [x] Home screen with navigation
- [x] Static peptide log display
- [x] Working reconstitution calculator
- [x] Complete survey wizard flow
- [x] Basic schedule view
- [ ] Refactor into separate component files

### Phase 2: Persistence
- [ ] Set up Supabase project
- [ ] User authentication
- [ ] CRUD operations for peptide log
- [ ] Dose history logging
- [ ] Save/load survey results

### Phase 3: Enhanced Features
- [ ] Full calendar view
- [ ] n8n integration for reminders
- [ ] Peptide information database
- [ ] Cycle planning tools
- [ ] Data export (PDF/CSV)

### Phase 4: Polish
- [ ] Onboarding flow
- [ ] Dark mode support
- [ ] PWA configuration
- [ ] Offline support
- [ ] Analytics integration

---

## Important Notes

### Medical Disclaimer
Always display: "This app is for educational and tracking purposes only. Always consult with a qualified healthcare provider before starting any peptide protocol."

### Data Privacy
- Peptide usage is sensitive health data
- Implement proper encryption for stored data
- Consider HIPAA implications if expanding commercially
- Allow full data export and deletion

### Unit Conversions
- 1 mg = 1000 mcg (micrograms)
- Insulin syringes: 100 units = 1 mL
- Always clarify units in UI to prevent dosing errors

---

## Commands Reference

```bash
# Development
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build

# Testing (future)
npm run test         # Run test suite
npm run test:e2e     # E2E tests with Playwright
```

---

## Related Resources
- Lucide Icons: https://lucide.dev/icons
- Tailwind CSS: https://tailwindcss.com/docs
- Supabase Docs: https://supabase.com/docs
- n8n Workflows: For scheduled reminder integrations
