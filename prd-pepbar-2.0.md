# PRD: Pepbar 2.0 — Peptide-Optimized Wellness Platform

## Introduction

Pepbar 2.0 transforms the existing peptide tracking utility into a comprehensive peptide-optimized wellness platform. The current MVP provides basic peptide logging, a reconstitution calculator, a goal-based survey, and a dosing schedule. This PRD defines the expansion to include progress tracking, analytics, health integrations, educational content, gamification, and lifestyle optimization features (workouts, cardio, nutrition).

**Core Insight:** Peptides are amplifiers — their effectiveness depends heavily on lifestyle factors (training, nutrition, recovery) being properly optimized. Pepbar 2.0 provides that optimization layer.

**Target Implementer:** AI coding agent (Claude Code or similar). All acceptance criteria are written to be explicit, verifiable, and unambiguous.

**Codebase:** Existing React + Vite app with Tailwind CSS, deployed on Vercel. Backend migration to Supabase required.

---

## Goals

- Enable visual progress tracking through before/after photos tied to protocols
- Provide data-driven insights via analytics dashboard with adherence metrics
- Integrate objective health data from blood work and Apple Health/Google Fit
- Automate reminders and alerts via n8n webhook workflows
- Educate users with a comprehensive peptide encyclopedia
- Improve safety with a peptide/medication interaction checker
- Increase engagement through streaks, achievements, and gamification
- Enable knowledge sharing via community protocol templates
- Optimize lifestyle factors with personalized workout, cardio, and meal plans
- Achieve 40%+ DAU/MAU ratio and 35%+ 7-day retention

---

## User Stories

### Phase 1: Foundation

#### US-001: Set up Supabase project and authentication
**Description:** As a developer, I need to initialize Supabase so the app has persistent storage and user accounts.

**Acceptance Criteria:**
- [ ] Create Supabase project with PostgreSQL database
- [ ] Configure Supabase Auth with email/password provider
- [ ] Install `@supabase/supabase-js` package
- [ ] Create `src/lib/supabase.js` with initialized client
- [ ] Create `src/contexts/AuthContext.jsx` with login/logout/signup functions
- [ ] Environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured
- [ ] npm run typecheck passes (if TypeScript) or no console errors
- [ ] Verify signup/login flow works in browser

---

#### US-002: Create core database schema
**Description:** As a developer, I need the database tables created so features have persistent storage.

**Acceptance Criteria:**
- [ ] Create `users` table extending Supabase auth.users with: `id (uuid, FK)`, `display_name`, `age`, `weight_lbs`, `experience_level`, `created_at`, `updated_at`
- [ ] Create `peptides` table: `id (uuid)`, `user_id (FK)`, `name`, `amount_mg`, `water_ml`, `reconstituted_date`, `expiration_date`, `remaining_doses`, `status (active|low|empty)`, `created_at`
- [ ] Create `doses` table: `id (uuid)`, `peptide_id (FK)`, `user_id (FK)`, `scheduled_at`, `completed_at`, `amount_mcg`, `notes`
- [ ] Create `protocols` table: `id (uuid)`, `user_id (FK)`, `name`, `start_date`, `end_date`, `status (active|completed|paused)`, `peptides_json`, `created_at`
- [ ] Enable Row Level Security (RLS) on all tables
- [ ] Create RLS policies: users can only read/write their own data
- [ ] Run migrations successfully
- [ ] Verify CRUD operations work via Supabase dashboard

---

#### US-003: Migrate existing local state to Supabase
**Description:** As a user, I want my peptide data saved to the cloud so it persists across devices and sessions.

**Acceptance Criteria:**
- [ ] Replace localStorage peptide storage with Supabase `peptides` table
- [ ] Replace localStorage dose logs with Supabase `doses` table
- [ ] Create `src/hooks/usePeptides.js` with `fetchPeptides`, `addPeptide`, `updatePeptide`, `deletePeptide`
- [ ] Create `src/hooks/useDoses.js` with `fetchDoses`, `logDose`, `updateDose`
- [ ] Loading states shown while fetching data
- [ ] Error states shown if database operations fail
- [ ] Optimistic updates for better UX (update UI immediately, rollback on error)
- [ ] Verify in browser: add peptide, refresh page, data persists

---

### Phase 1: Peptide Encyclopedia

#### US-004: Create peptides reference database table
**Description:** As a developer, I need a peptides reference table to store encyclopedia data.

**Acceptance Criteria:**
- [ ] Create `peptide_encyclopedia` table: `id (uuid)`, `name (unique)`, `category`, `description`, `mechanism`, `mechanism_eli5`, `typical_dose_min_mcg`, `typical_dose_max_mcg`, `frequency`, `half_life_hours`, `administration_route`, `common_stacks (text[])`, `contraindications (text[])`, `research_links (jsonb)`, `created_at`, `updated_at`
- [ ] Table is publicly readable (no RLS restriction for reads)
- [ ] Seed table with initial 15 peptides: BPC-157, TB-500, Ipamorelin, CJC-1295, Semaglutide, AOD-9604, GHK-Cu, Epithalon, DSIP, Semax, Selank, PT-141, Melanotan II, GHRP-6, GHRP-2
- [ ] Each seeded peptide has complete data for all fields
- [ ] Verify data accessible via Supabase client query

---

#### US-005: Build Encyclopedia list view
**Description:** As a user, I want to browse all peptides in a searchable list so I can learn about options.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/EncyclopediaScreen.jsx`
- [ ] Fetch peptides from `peptide_encyclopedia` table on mount
- [ ] Display peptides as cards in a scrollable list
- [ ] Each card shows: name, category badge, one-line description
- [ ] Cards sorted alphabetically by name
- [ ] Loading skeleton shown while fetching
- [ ] Empty state if no peptides found
- [ ] Add "Encyclopedia" navigation item to home screen (📚 icon)
- [ ] npm run typecheck passes
- [ ] Verify in browser: navigate to Encyclopedia, see list of peptides

---

#### US-006: Add search and filter to Encyclopedia
**Description:** As a user, I want to search and filter peptides so I can find what I need quickly.

**Acceptance Criteria:**
- [ ] Add search input at top of Encyclopedia screen
- [ ] Search filters peptides by name (case-insensitive, partial match)
- [ ] Add category filter dropdown with options: All, Healing, GH Secretagogue, Fat Loss, Anti-Aging, Sleep, Cognitive, Sexual Health, Tanning
- [ ] Filters combine (search AND category)
- [ ] Filter state updates immediately on input (debounced 300ms for search)
- [ ] Show "No peptides found" message when filters return empty
- [ ] Clear filters button resets to default state
- [ ] npm run typecheck passes
- [ ] Verify in browser: search "BPC", filter by "Healing", see correct results

---

#### US-007: Build Encyclopedia detail view
**Description:** As a user, I want to view detailed information about a peptide so I can make informed decisions.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/PeptideDetailScreen.jsx`
- [ ] Accept peptide ID via URL parameter (`/encyclopedia/:id`)
- [ ] Fetch single peptide from `peptide_encyclopedia` table
- [ ] Display sections: Overview, Mechanism (with ELI5 toggle), Dosing, Half-Life, Administration, Common Stacks, Contraindications, Research Links
- [ ] "Mechanism" section has toggle button to switch between technical and ELI5 explanation
- [ ] "Common Stacks" shows clickable links to other peptides in encyclopedia
- [ ] "Research Links" opens external links in new tab
- [ ] Back button returns to Encyclopedia list (preserves filters)
- [ ] 404 state if peptide ID not found
- [ ] npm run typecheck passes
- [ ] Verify in browser: click peptide card, see full detail page, click stack link, navigate to that peptide

---

#### US-008: Add "Use This Peptide" action from Encyclopedia
**Description:** As a user, I want to add a peptide to my log directly from the Encyclopedia so I don't have to re-enter data.

**Acceptance Criteria:**
- [ ] Add "Add to My Log" button on PeptideDetailScreen
- [ ] Button opens modal with fields: amount_mg (pre-filled if typical dose available), water_ml, reconstituted_date (default today)
- [ ] On submit, create entry in `peptides` table for current user
- [ ] Show success toast: "Added [name] to your log"
- [ ] Navigate to Log screen after successful add
- [ ] If user not logged in, show prompt to sign up/login first
- [ ] npm run typecheck passes
- [ ] Verify in browser: view peptide detail, click "Add to My Log", fill form, see peptide in Log screen

---

### Phase 1: Interaction Checker

#### US-009: Create interactions database table
**Description:** As a developer, I need a table to store peptide interaction data.

**Acceptance Criteria:**
- [ ] Create `peptide_interactions` table: `id (uuid)`, `peptide_a (text)`, `peptide_b (text)`, `severity (safe|caution|avoid)`, `description`, `mechanism`, `source`, `created_at`
- [ ] Create unique constraint on (peptide_a, peptide_b) pair (alphabetically ordered)
- [ ] Table publicly readable
- [ ] Seed with known interactions:
  - Ipamorelin + CJC-1295: safe, "Synergistic GH release"
  - GHRP-6 + GHRP-2: caution, "Redundant mechanisms, choose one"
  - Multiple GH secretagogues (3+): avoid, "Excessive GH stimulation"
  - Semaglutide + Insulin: caution, "Monitor blood glucose closely"
  - BPC-157 + TB-500: safe, "Synergistic healing"
- [ ] Verify data accessible via query

---

#### US-010: Build Interaction Checker UI
**Description:** As a user, I want to check if my peptide stack has any interactions so I can stay safe.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/InteractionCheckerScreen.jsx`
- [ ] Add "Interaction Checker" to home navigation (⚠️ icon)
- [ ] UI shows multi-select input to choose peptides (from user's log + encyclopedia)
- [ ] "Check Interactions" button triggers analysis
- [ ] Analysis checks all pairs of selected peptides against `peptide_interactions` table
- [ ] Display results grouped by severity: Avoid (red), Caution (yellow), Safe (green)
- [ ] Each result shows: peptide pair, severity badge, description
- [ ] If no interactions found, show "No known interactions between selected peptides"
- [ ] Prominent disclaimer at bottom: "This is not medical advice. Always consult a healthcare provider."
- [ ] npm run typecheck passes
- [ ] Verify in browser: select 3 peptides, click check, see interaction results with correct severity colors

---

#### US-011: Add medication input to Interaction Checker
**Description:** As a user, I want to check interactions between peptides and my medications.

**Acceptance Criteria:**
- [ ] Add "Medications" text input field (comma-separated or tag input)
- [ ] Create `peptide_medication_interactions` table: `id`, `peptide`, `medication`, `severity`, `description`, `mechanism`
- [ ] Seed with common interactions:
  - GH peptides + Diabetes medications: caution, "May affect blood glucose"
  - Semaglutide + Metformin: caution, "GI side effects may compound"
  - BPC-157 + NSAIDs: safe, "May enhance healing"
  - GH peptides + Thyroid medications: caution, "Monitor thyroid levels"
- [ ] Include medications in interaction check
- [ ] Results show peptide-medication interactions separately from peptide-peptide
- [ ] npm run typecheck passes
- [ ] Verify in browser: enter "Metformin" as medication, select Semaglutide, see caution result

---

### Phase 2: Progress Tracking — Photos

#### US-012: Create progress photos database table
**Description:** As a developer, I need storage for user progress photos.

**Acceptance Criteria:**
- [ ] Create Supabase Storage bucket `progress-photos` with private access
- [ ] Create `progress_photos` table: `id (uuid)`, `user_id (FK)`, `protocol_id (FK, nullable)`, `image_path`, `pose (front|side|back)`, `notes`, `taken_at`, `created_at`
- [ ] RLS policy: users can only access their own photos
- [ ] Storage policy: users can only upload to their own folder (`user_id/*`)
- [ ] Verify upload and retrieval works via Supabase dashboard

---

#### US-013: Build photo capture screen
**Description:** As a user, I want to take progress photos so I can track my physical changes.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/ProgressPhotosScreen.jsx`
- [ ] Add "Progress Photos" to home navigation (📸 icon)
- [ ] "Take Photo" button opens device camera (or file picker on desktop)
- [ ] After capture, show preview with options: Pose selector (front/side/back), Notes input, Protocol selector (optional)
- [ ] Date automatically set to current timestamp
- [ ] "Save" uploads image to Supabase Storage and creates `progress_photos` record
- [ ] Show upload progress indicator
- [ ] Success toast on completion
- [ ] Saved photos appear in gallery below capture button
- [ ] npm run typecheck passes
- [ ] Verify in browser: capture photo, select pose, save, see in gallery

---

#### US-014: Build photo gallery and comparison view
**Description:** As a user, I want to compare before/after photos side-by-side so I can see my progress.

**Acceptance Criteria:**
- [ ] Photo gallery shows thumbnails grouped by month
- [ ] Tapping thumbnail opens full-size view
- [ ] "Compare" mode allows selecting exactly 2 photos
- [ ] Comparison view shows photos side-by-side with dates labeled
- [ ] Slider control to overlay/fade between photos
- [ ] Filter gallery by: pose, protocol, date range
- [ ] Delete photo option (with confirmation dialog)
- [ ] npm run typecheck passes
- [ ] Verify in browser: upload 2 photos, enter compare mode, see side-by-side slider working

---

### Phase 2: Progress Tracking — Blood Work

#### US-015: Create biomarkers database table
**Description:** As a developer, I need storage for blood work results.

**Acceptance Criteria:**
- [ ] Create `biomarkers` table: `id (uuid)`, `user_id (FK)`, `marker_name`, `value (numeric)`, `unit`, `reference_min`, `reference_max`, `lab_name`, `recorded_at`, `notes`, `created_at`
- [ ] Create `biomarker_definitions` table: `name (PK)`, `category`, `unit`, `reference_min`, `reference_max`, `description`, `related_peptides (text[])`
- [ ] Seed `biomarker_definitions` with:
  - IGF-1: category "GH", unit "ng/mL", ref 100-300, related ["Ipamorelin", "CJC-1295", "GHRP-6"]
  - Fasting Glucose: category "Metabolic", unit "mg/dL", ref 70-100
  - Total Cholesterol: category "Lipids", unit "mg/dL", ref 0-200
  - CRP: category "Inflammation", unit "mg/L", ref 0-3, related ["BPC-157", "TB-500"]
  - (Add 10 more common markers)
- [ ] RLS on `biomarkers` table
- [ ] Verify schema via Supabase dashboard

---

#### US-016: Build blood work entry UI
**Description:** As a user, I want to log my blood work results so I can track biomarkers over time.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/BloodWorkScreen.jsx`
- [ ] Add "Blood Work" to home navigation (🩸 icon)
- [ ] "Add Results" button opens entry form
- [ ] Form has: Date picker (recorded_at), Lab name (optional text input)
- [ ] Marker entry: searchable dropdown from `biomarker_definitions`, value input, unit auto-filled
- [ ] "Add Another Marker" button allows multiple markers per entry session
- [ ] On save, create one `biomarkers` record per marker
- [ ] Validation: value must be positive number
- [ ] Success toast on save
- [ ] npm run typecheck passes
- [ ] Verify in browser: add IGF-1 value of 250, save, see in blood work history

---

#### US-017: Build biomarker trend charts
**Description:** As a user, I want to see charts of my biomarkers over time so I can correlate with protocols.

**Acceptance Criteria:**
- [ ] Blood Work screen shows list of tracked markers (unique marker names from user's data)
- [ ] Tapping a marker opens trend view
- [ ] Trend view shows line chart with: X-axis = date, Y-axis = value
- [ ] Reference range shown as shaded band on chart
- [ ] Values outside reference range highlighted in red
- [ ] Chart library: recharts (already available)
- [ ] Show active protocols as vertical markers on chart timeline
- [ ] "No data" state if fewer than 2 data points
- [ ] npm run typecheck passes
- [ ] Verify in browser: add 3 IGF-1 values on different dates, see line chart with trend

---

### Phase 2: Analytics Dashboard

#### US-018: Build adherence tracking system
**Description:** As a developer, I need to calculate dose adherence metrics.

**Acceptance Criteria:**
- [ ] Create `src/utils/adherenceCalculations.js`
- [ ] Function `calculateAdherenceRate(doses, startDate, endDate)`: returns percentage of scheduled doses completed
- [ ] Function `calculateCurrentStreak(doses)`: returns consecutive days with all doses completed
- [ ] Function `calculateLongestStreak(doses)`: returns longest streak in history
- [ ] Function `getMissedDoses(doses, startDate, endDate)`: returns array of missed dose records
- [ ] All functions handle edge cases: no doses, future scheduled doses, partial days
- [ ] Unit tests for all functions pass
- [ ] npm run typecheck passes

---

#### US-019: Build Analytics Dashboard UI
**Description:** As a user, I want to see my adherence stats and trends so I can stay motivated.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/AnalyticsDashboardScreen.jsx`
- [ ] Add "Analytics" to home navigation (📊 icon)
- [ ] Top section shows metric cards:
  - Current Streak (days, with 🔥 icon)
  - Adherence Rate (percentage, this week)
  - Longest Streak (days)
  - Total Doses Logged (count)
- [ ] Middle section shows calendar heat map (last 90 days)
  - Each day colored by adherence: green (100%), yellow (partial), red (0%), gray (no scheduled)
  - Tapping a day shows doses for that day
- [ ] Bottom section shows line chart of weekly adherence rate (last 12 weeks)
- [ ] All data fetched from `doses` table for current user
- [ ] Loading state while fetching
- [ ] npm run typecheck passes
- [ ] Verify in browser: log some doses, navigate to Analytics, see stats and charts

---

#### US-020: Add protocol timeline visualization
**Description:** As a user, I want to see my protocol history on a timeline so I can track cycles.

**Acceptance Criteria:**
- [ ] Add "Protocols" tab to Analytics Dashboard
- [ ] Show horizontal timeline with protocol bars
- [ ] Each bar shows: protocol name, start date, end date (or "ongoing"), status color
- [ ] Bars colored by status: green (active), blue (completed), gray (paused)
- [ ] Tapping a bar shows protocol details: peptides included, duration, adherence rate
- [ ] "Add Protocol" button to create new protocol record
- [ ] Current date shown as vertical line on timeline
- [ ] npm run typecheck passes
- [ ] Verify in browser: create a protocol, see on timeline, tap to see details

---

### Phase 3: Automation — n8n Webhooks

#### US-021: Create webhook endpoint infrastructure
**Description:** As a developer, I need Supabase Edge Functions to send webhooks to n8n.

**Acceptance Criteria:**
- [ ] Create Supabase Edge Function `send-webhook`
- [ ] Function accepts: `event_type`, `user_id`, `payload`
- [ ] Function fetches user's webhook URL from `user_settings` table
- [ ] Function sends POST request to webhook URL with JSON body:
  ```json
  {
    "event": "dose_reminder",
    "timestamp": "ISO8601",
    "user_id": "uuid",
    "payload": { ... }
  }
  ```
- [ ] Function includes `X-Pepbar-Signature` header (HMAC-SHA256 of body)
- [ ] Function handles errors gracefully (log, don't crash)
- [ ] Create `user_settings` table: `user_id (PK, FK)`, `webhook_url`, `webhook_secret`, `notifications_enabled`, `reminder_minutes_before`
- [ ] Deploy Edge Function to Supabase
- [ ] Verify function can be invoked via Supabase client

---

#### US-022: Build webhook configuration UI
**Description:** As a user, I want to configure my n8n webhook so I receive automated notifications.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/SettingsScreen.jsx`
- [ ] Add "Settings" to home navigation (⚙️ icon)
- [ ] Settings section: "Notifications & Automation"
- [ ] Fields: Webhook URL (text input), Webhook Secret (text input, masked), Enable Notifications (toggle)
- [ ] "Test Webhook" button sends test event to configured URL
- [ ] Show success/error result of test
- [ ] "Reminder Timing" dropdown: 5 min, 15 min, 30 min, 1 hour before scheduled dose
- [ ] Save button persists to `user_settings` table
- [ ] npm run typecheck passes
- [ ] Verify in browser: enter webhook URL, click test, receive test payload at endpoint

---

#### US-023: Implement scheduled dose reminder triggers
**Description:** As a user, I want to receive reminders before my scheduled doses.

**Acceptance Criteria:**
- [ ] Create Supabase Database Function (pg_cron) `check_upcoming_doses`
- [ ] Function runs every 5 minutes
- [ ] Queries `doses` table for: scheduled_at within next 60 minutes, not yet completed, not already reminded
- [ ] For each match, check user's `reminder_minutes_before` setting
- [ ] If current time is within reminder window, invoke `send-webhook` Edge Function with:
  ```json
  {
    "event": "dose_reminder",
    "peptide": "BPC-157",
    "dose_mcg": 250,
    "scheduled_time": "2026-01-11T08:00:00Z",
    "remaining_doses": 12
  }
  ```
- [ ] Mark dose as `reminder_sent = true` to prevent duplicate reminders
- [ ] Add `reminder_sent (boolean)` column to `doses` table
- [ ] Verify: schedule a dose 10 minutes from now, wait, receive webhook

---

#### US-024: Implement inventory alert webhooks
**Description:** As a user, I want alerts when my peptide inventory is low or expiring.

**Acceptance Criteria:**
- [ ] Create Database Function `check_inventory_alerts` (runs daily at 9am)
- [ ] Query `peptides` for: remaining_doses <= 5, status = 'active'
- [ ] Send webhook event `low_inventory` with: peptide name, remaining doses
- [ ] Query `peptides` for: expiration_date within 3 days, status = 'active'
- [ ] Send webhook event `expiring_vial` with: peptide name, expiration date, days remaining
- [ ] Add `last_low_alert_at` and `last_expiry_alert_at` columns to prevent daily spam (alert once per vial)
- [ ] Verify: set a peptide to 3 remaining doses, trigger function, receive webhook

---

### Phase 3: Health Platform Integration

#### US-025: Design health sync data models
**Description:** As a developer, I need tables to store synced health data.

**Acceptance Criteria:**
- [ ] Create `health_sync_data` table: `id (uuid)`, `user_id (FK)`, `source (apple_health|google_fit)`, `metric_type (sleep_duration|weight|resting_hr|hrv|steps)`, `value (numeric)`, `unit`, `recorded_at`, `synced_at`
- [ ] Create `health_sync_settings` table: `user_id (PK, FK)`, `apple_health_enabled`, `google_fit_enabled`, `sync_sleep`, `sync_weight`, `sync_hr`, `sync_activity`, `last_sync_at`
- [ ] RLS policies for both tables
- [ ] Verify tables created

---

#### US-026: Build health sync settings UI
**Description:** As a user, I want to configure which health metrics to sync.

**Acceptance Criteria:**
- [ ] Add "Health Integrations" section to Settings screen
- [ ] Show connection status for Apple Health and Google Fit
- [ ] "Connect Apple Health" button (shows on iOS/macOS only)
- [ ] "Connect Google Fit" button (shows on Android/web)
- [ ] After connecting, show toggles for each metric type:
  - Sleep Duration
  - Weight
  - Resting Heart Rate
  - HRV
  - Steps/Activity
- [ ] "Sync Now" button triggers manual sync
- [ ] Show last sync timestamp
- [ ] Disconnection option with confirmation
- [ ] npm run typecheck passes
- [ ] Verify in browser: see health integration options, toggles save to database

---

#### US-027: Implement health data correlation insights
**Description:** As a user, I want to see how my peptide protocols correlate with health metrics.

**Acceptance Criteria:**
- [ ] Add "Correlations" tab to Analytics Dashboard
- [ ] Show correlation cards for each active protocol:
  - "Since starting [protocol], your [metric] has [increased/decreased] by [X%]"
- [ ] Calculate correlation by comparing metric averages: 30 days before protocol vs. during protocol
- [ ] Only show correlations with >10% change
- [ ] Include disclaimer: "Correlation does not imply causation"
- [ ] Metrics included: sleep duration, weight, resting HR, HRV
- [ ] "Learn More" expands to show chart overlay of metric + protocol timeline
- [ ] npm run typecheck passes
- [ ] Verify in browser: with health data synced and active protocol, see correlation insights

---

### Phase 4: Gamification

#### US-028: Create achievements system database
**Description:** As a developer, I need tables for the achievement system.

**Acceptance Criteria:**
- [ ] Create `achievement_definitions` table: `id (text PK)`, `name`, `description`, `icon`, `criteria_type`, `criteria_value`, `category`
- [ ] Create `user_achievements` table: `id (uuid)`, `user_id (FK)`, `achievement_id (FK)`, `unlocked_at`, `progress_value`
- [ ] Seed `achievement_definitions` with:
  - `first_dose`: "First Dose", "Log your first dose", "💉", `dose_count`, 1
  - `week_warrior`: "Week Warrior", "7-day dose streak", "🔥", `streak_days`, 7
  - `month_master`: "Month Master", "30-day dose streak", "📅", `streak_days`, 30
  - `century_club`: "Century Club", "100-day streak", "🏆", `streak_days`, 100
  - `calculator_pro`: "Calculator Pro", "Use calculator 50 times", "🧮", `calculator_uses`, 50
  - `documenter`: "Documenter", "Log 10 progress photos", "📸", `photo_count`, 10
  - `lab_rat`: "Lab Rat", "Log 5 blood work panels", "🔬", `bloodwork_count`, 5
  - `protocol_complete`: "Protocol Complete", "Finish a full protocol", "🎯", `protocols_completed`, 1
- [ ] RLS on `user_achievements`
- [ ] Verify seed data

---

#### US-029: Implement achievement unlock logic
**Description:** As a developer, I need functions to check and unlock achievements.

**Acceptance Criteria:**
- [ ] Create `src/utils/achievementChecker.js`
- [ ] Function `checkAchievements(userId)`: queries user's stats, compares against definitions, unlocks earned achievements
- [ ] Function `unlockAchievement(userId, achievementId)`: creates record in `user_achievements`, returns achievement data for display
- [ ] Function `getUnlockedAchievements(userId)`: returns list of user's unlocked achievements
- [ ] Function `getAchievementProgress(userId, achievementId)`: returns current progress toward locked achievement
- [ ] Call `checkAchievements` after: dose logged, photo uploaded, blood work saved, protocol completed, calculator used
- [ ] Prevent duplicate unlocks (check if already unlocked)
- [ ] npm run typecheck passes

---

#### US-030: Build achievements UI and notifications
**Description:** As a user, I want to see my achievements and be notified when I unlock new ones.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/AchievementsScreen.jsx`
- [ ] Add "Achievements" to home navigation (🏆 icon)
- [ ] Display grid of all achievements
- [ ] Unlocked achievements: full color, icon, name, unlock date
- [ ] Locked achievements: grayed out, progress bar showing X/Y toward unlock
- [ ] Achievement categories: Streaks, Tracking, Milestones
- [ ] Filter by category
- [ ] When achievement unlocks, show celebration modal:
  - Confetti animation
  - Achievement icon and name
  - "Awesome!" dismiss button
- [ ] Toast notification also shown
- [ ] npm run typecheck passes
- [ ] Verify in browser: log first dose, see "First Dose" achievement celebration modal

---

#### US-031: Display streak prominently on home screen
**Description:** As a user, I want to see my current streak on the home screen so I stay motivated.

**Acceptance Criteria:**
- [ ] Add streak display card to HomeScreen, above navigation grid
- [ ] Show current streak with 🔥 icon and day count
- [ ] If streak is 0, show motivational message: "Start your streak today!"
- [ ] If streak > 7, show enhanced styling (gold border, larger number)
- [ ] Streak updates in real-time when dose logged
- [ ] Tapping streak card navigates to Analytics Dashboard
- [ ] npm run typecheck passes
- [ ] Verify in browser: see streak on home screen, log dose, see streak update

---

### Phase 4: Protocol Templates

#### US-032: Create templates database schema
**Description:** As a developer, I need tables for protocol templates.

**Acceptance Criteria:**
- [ ] Create `protocol_templates` table: `id (uuid)`, `name`, `description`, `category`, `peptides_json`, `schedule_json`, `duration_weeks`, `difficulty`, `goals (text[])`, `is_public`, `author_id (FK, nullable)`, `usage_count`, `rating_avg`, `created_at`
- [ ] Create `template_ratings` table: `id (uuid)`, `template_id (FK)`, `user_id (FK)`, `rating (1-5)`, `review_text`, `created_at`
- [ ] Unique constraint on (template_id, user_id) for ratings
- [ ] Seed with 5 official templates:
  - "Beginner Fat Loss": Semaglutide, 12 weeks, goals: ["Fat Loss"]
  - "Injury Recovery": BPC-157 + TB-500, 6 weeks, goals: ["Recovery", "Joint Health"]
  - "GH Optimization": Ipamorelin + CJC-1295, 12 weeks, goals: ["Muscle Gain", "Anti-Aging"]
  - "Anti-Aging Starter": GHK-Cu + Epithalon, 8 weeks, goals: ["Anti-Aging", "Skin Health"]
  - "Sleep Reset": DSIP, 4 weeks, goals: ["Sleep Quality"]
- [ ] Each template has complete peptides_json with doses and schedule_json with timing
- [ ] Public templates readable by all; user templates have RLS

---

#### US-033: Build template browser UI
**Description:** As a user, I want to browse protocol templates so I can learn from proven stacks.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/TemplatesScreen.jsx`
- [ ] Add "Templates" to home navigation (📋 icon)
- [ ] Display templates as cards showing: name, description preview, duration, rating stars, usage count
- [ ] Filter by category: All, Fat Loss, Healing, GH, Anti-Aging, Sleep, Cognitive
- [ ] Filter by difficulty: Beginner, Intermediate, Advanced
- [ ] Sort by: Popular (usage_count), Rating, Newest
- [ ] Search by name
- [ ] Loading state while fetching
- [ ] npm run typecheck passes
- [ ] Verify in browser: see template cards, filter by category, sort by rating

---

#### US-034: Build template detail and import flow
**Description:** As a user, I want to view template details and import one to start my own protocol.

**Acceptance Criteria:**
- [ ] Template detail screen shows:
  - Full description
  - Peptides list with doses and timing
  - Weekly schedule visualization
  - Duration and difficulty
  - Goals tags
  - Author (if community) or "Official Pepbar Template"
  - Average rating and review count
  - "Use This Template" CTA button
- [ ] "Use This Template" opens confirmation modal:
  - Shows start date picker (default: today)
  - Lists peptides that will be added to log
  - Warns if peptides already in log
- [ ] On confirm:
  - Create `protocols` record with template data
  - Create `peptides` records for each peptide (or link existing)
  - Create scheduled `doses` records based on schedule_json
  - Navigate to Planner screen showing new schedule
- [ ] Increment `usage_count` on template
- [ ] npm run typecheck passes
- [ ] Verify in browser: view template, click "Use This Template", see protocol created with scheduled doses

---

#### US-035: Build template rating and review UI
**Description:** As a user, I want to rate and review templates I've used.

**Acceptance Criteria:**
- [ ] On template detail, show "Rate This Template" section (only if user has used it)
- [ ] Star rating selector (1-5 stars)
- [ ] Optional review text area (max 500 characters)
- [ ] Submit button saves to `template_ratings`
- [ ] If user already rated, show their rating with "Edit" option
- [ ] Reviews section below rating shows recent reviews from other users
- [ ] Each review shows: star rating, review text, author display name, date
- [ ] Sort reviews by: Newest, Highest Rated, Lowest Rated
- [ ] npm run typecheck passes
- [ ] Verify in browser: use a template, return to detail, submit rating, see it displayed

---

### Phase 5: Lifestyle Optimization — Workouts

#### US-036: Create workout data models
**Description:** As a developer, I need tables for workout plans and exercises.

**Acceptance Criteria:**
- [ ] Create `exercises` table: `id (uuid)`, `name`, `muscle_group`, `equipment`, `difficulty`, `instructions`, `video_url (nullable)`
- [ ] Create `workout_plans` table: `id (uuid)`, `user_id (FK)`, `protocol_id (FK, nullable)`, `name`, `split_type`, `days_per_week`, `plan_json`, `created_at`
- [ ] Create `workout_logs` table: `id (uuid)`, `user_id (FK)`, `workout_plan_id (FK)`, `exercises_json`, `completed_at`, `notes`
- [ ] Seed `exercises` with 50+ common exercises across muscle groups:
  - Chest: Bench Press, Incline DB Press, Cable Fly, Push-ups
  - Back: Pull-ups, Barbell Row, Lat Pulldown, Seated Row
  - Shoulders: OHP, Lateral Raises, Face Pulls, Arnold Press
  - Legs: Squat, Deadlift, Leg Press, Lunges, RDL
  - Arms: Barbell Curl, Tricep Pushdown, Hammer Curl
  - Core: Plank, Cable Crunch, Hanging Leg Raise
- [ ] RLS on user tables
- [ ] Verify schema

---

#### US-037: Build workout recommendation engine
**Description:** As a developer, I need logic to generate personalized workout plans.

**Acceptance Criteria:**
- [ ] Create `src/utils/workoutRecommendations.js`
- [ ] Function `generateWorkoutPlan(userProfile, activeProtocol, preferences)`:
  - Input: user age/experience, active peptides, days per week, available equipment, goals
  - Output: complete plan_json with daily workouts
- [ ] Stack-specific rules implemented:
  - GH peptides → Heavy compounds, lower reps (4-6), train fasted
  - Fat loss → Higher volume, moderate weight, supersets
  - Healing → Deload protocols, mobility focus, avoid heavy loading
  - Muscle gain → Hypertrophy focus (8-12 reps), progressive overload
- [ ] Plan includes: exercise name, sets, reps, rest period, notes/tips
- [ ] Plan respects equipment availability (no barbell exercises if "dumbbells only")
- [ ] npm run typecheck passes

---

#### US-038: Build workout plan UI
**Description:** As a user, I want to see my personalized workout plan and log workouts.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/WorkoutScreen.jsx`
- [ ] Add "Workouts" to home navigation (🏋️ icon)
- [ ] If no plan exists, show "Generate Plan" wizard:
  - Step 1: Days per week (3-6)
  - Step 2: Available equipment (multi-select: full gym, dumbbells, bodyweight, bands)
  - Step 3: Experience level
  - Step 4: Any injuries/limitations (optional text)
- [ ] Generate plan using recommendation engine
- [ ] Display plan as weekly view with expandable day cards
- [ ] Each day shows: day name (Push A, Pull B, etc.), exercise list with sets/reps
- [ ] Peptide timing tip shown at top if relevant (e.g., "Train fasted for GH optimization")
- [ ] "Start Workout" button on each day
- [ ] npm run typecheck passes
- [ ] Verify in browser: complete wizard, see generated workout plan

---

#### US-039: Build workout logging flow
**Description:** As a user, I want to log my workout with weights and reps so I can track progress.

**Acceptance Criteria:**
- [ ] "Start Workout" opens workout logging screen
- [ ] Shows exercise list from plan for that day
- [ ] Each exercise expandable to show sets
- [ ] Each set has inputs: weight (number), reps (number), completed checkbox
- [ ] "Add Set" button to add extra sets
- [ ] Rest timer between sets (shows countdown after completing a set)
- [ ] "Swap Exercise" option shows alternatives for same muscle group
- [ ] "Complete Workout" button saves to `workout_logs`
- [ ] Workout duration automatically tracked (start to complete)
- [ ] Success celebration on completion
- [ ] npm run typecheck passes
- [ ] Verify in browser: start workout, log sets for each exercise, complete, see in history

---

### Phase 5: Lifestyle Optimization — Cardio

#### US-040: Build cardio recommendation engine
**Description:** As a developer, I need logic to generate cardio recommendations.

**Acceptance Criteria:**
- [ ] Create `src/utils/cardioRecommendations.js`
- [ ] Function `generateCardioRegimen(userProfile, activeProtocol)`:
  - Output: weekly cardio plan with type, duration, intensity, timing
- [ ] Stack-specific rules:
  - Fat loss (Semaglutide): LISS 30-45min, 5x/week, fasted AM preferred
  - GH peptides: HIIT 2-3x/week post-workout, avoid excessive cardio
  - Healing: Low-impact only (swimming, cycling), no HIIT
  - Muscle gain: Minimal (2x/week LISS for health)
  - Sleep/cognitive: Morning walks, evening yoga, no late intense cardio
- [ ] Include heart rate zone targets based on goals
- [ ] npm run typecheck passes

---

#### US-041: Build cardio plan UI
**Description:** As a user, I want to see my cardio recommendations.

**Acceptance Criteria:**
- [ ] Add "Cardio" tab to Workout screen (or separate entry)
- [ ] Display weekly cardio schedule:
  - Day, cardio type, duration, intensity level
  - Heart rate zone target (with BPM range based on user age)
- [ ] Each day expandable with tips (e.g., "Fasted AM cardio maximizes fat oxidation")
- [ ] Stack-specific explanation card at top explaining why this regimen
- [ ] "Log Cardio" button to record completed session
- [ ] Cardio log includes: type, duration, avg HR (manual input), notes
- [ ] npm run typecheck passes
- [ ] Verify in browser: see cardio regimen based on active protocol

---

### Phase 5: Lifestyle Optimization — Nutrition

#### US-042: Create nutrition data models
**Description:** As a developer, I need tables for nutrition guidance and meal plans.

**Acceptance Criteria:**
- [ ] Create `nutrition_guidance` table: `peptide_category`, `prioritize (text[])`, `limit (text[])`, `timing_tips (text[])`, `hydration_notes`
- [ ] Create `meal_plans` table: `id (uuid)`, `user_id (FK)`, `date`, `meals_json`, `total_calories`, `total_protein`, `total_carbs`, `total_fat`, `created_at`
- [ ] Create `foods` table: `id (uuid)`, `name`, `calories_per_100g`, `protein_per_100g`, `carbs_per_100g`, `fat_per_100g`, `category`
- [ ] Seed `nutrition_guidance` for each peptide category:
  - GH: prioritize ["Protein 1g/lb", "Healthy fats", "Complex carbs"], limit ["High-glycemic near dosing", "Excess sugar"], timing ["Dose fasted", "Eat 30min+ after"]
  - Fat Loss: prioritize ["Lean protein", "Fiber", "Vegetables"], limit ["Fatty/greasy foods", "Large portions", "Alcohol"]
  - Healing: prioritize ["Collagen/bone broth", "Vitamin C", "Zinc", "Omega-3s"], limit ["Inflammatory foods", "Processed foods"]
  - Sleep: prioritize ["Magnesium", "Tryptophan", "Tart cherry"], limit ["Caffeine after 2pm", "Heavy evening meals", "Alcohol"]
  - Cognitive: prioritize ["Omega-3s", "Choline", "Antioxidants"], limit ["Excess caffeine", "Blood sugar spikes"]
- [ ] Seed `foods` with 100+ common foods
- [ ] RLS on user tables

---

#### US-043: Build food guidance UI
**Description:** As a user, I want to see what foods to eat and avoid based on my protocol.

**Acceptance Criteria:**
- [ ] Create `src/components/screens/NutritionScreen.jsx`
- [ ] Add "Nutrition" to home navigation (🥗 icon)
- [ ] Display guidance based on active protocol's peptide category:
  - "Prioritize" section with green checkmarks
  - "Limit/Avoid" section with red X marks
  - "Timing Tips" section with clock icons
  - "Hydration" note at bottom
- [ ] If multiple peptide categories active, merge guidance (show all)
- [ ] "Why This Guidance" expandable explains the science briefly
- [ ] Link to encyclopedia entries for related peptides
- [ ] npm run typecheck passes
- [ ] Verify in browser: with active Semaglutide protocol, see fat loss nutrition guidance

---

#### US-044: Build meal plan generator
**Description:** As a user, I want a daily meal plan that fits my protocol and goals.

**Acceptance Criteria:**
- [ ] Add "Meal Plan" tab to Nutrition screen
- [ ] "Generate Meal Plan" button opens wizard:
  - Step 1: Confirm weight, goal (lose/maintain/gain), activity level
  - Step 2: Dietary restrictions (multi-select: none, vegetarian, vegan, keto, gluten-free, dairy-free)
  - Step 3: Meals per day (3, 4, 5)
- [ ] Calculate TDEE and target macros based on inputs and active protocol
- [ ] Function `generateMealPlan(tdee, macros, restrictions, mealCount)`:
  - Output: meals_json with breakfast, lunch, dinner, snacks
  - Each meal: name, foods with portions, calories, macros
- [ ] Display meal plan for today:
  - Meal cards with food list and macros
  - Total calories and macros summary at top
  - Progress bars showing macro targets vs. actual
- [ ] Peptide timing integrated (e.g., "Take Semaglutide before this meal")
- [ ] npm run typecheck passes
- [ ] Verify in browser: generate meal plan, see daily meals with macros

---

#### US-045: Build grocery list feature
**Description:** As a user, I want a grocery list generated from my meal plan.

**Acceptance Criteria:**
- [ ] "Grocery List" button on Meal Plan screen
- [ ] Aggregate all ingredients from current week's meal plans
- [ ] Combine duplicate ingredients (e.g., "Chicken breast: 2.5 lbs total")
- [ ] Group by category: Produce, Protein, Dairy, Pantry, Other
- [ ] Checkbox to mark items as purchased
- [ ] "Copy to Clipboard" button exports plain text list
- [ ] "Share" button opens native share sheet
- [ ] List persists (saved to localStorage or database)
- [ ] npm run typecheck passes
- [ ] Verify in browser: view meal plan, open grocery list, see aggregated ingredients

---

#### US-046: Add meal swap functionality
**Description:** As a user, I want to swap meals I don't like for alternatives.

**Acceptance Criteria:**
- [ ] Each meal card has "Swap" icon button
- [ ] Tapping swap shows 3 alternative meals with similar macros
- [ ] Alternatives respect same dietary restrictions
- [ ] Tapping alternative replaces the meal in plan
- [ ] "Regenerate Day" button regenerates all meals for that day
- [ ] Swapped meals persist when saving plan
- [ ] npm run typecheck passes
- [ ] Verify in browser: view meal plan, swap lunch, see new meal with similar macros

---

### Phase 6: Polish & Completion

#### US-047: Implement global error handling
**Description:** As a developer, I need consistent error handling across the app.

**Acceptance Criteria:**
- [ ] Create `src/components/ErrorBoundary.jsx` wrapping entire app
- [ ] Network errors show toast with retry option
- [ ] 404 states have friendly messaging and navigation back
- [ ] Form validation errors display inline below fields
- [ ] Supabase errors mapped to user-friendly messages
- [ ] Error state for each screen when data fetch fails
- [ ] Console.error still logs full error for debugging
- [ ] npm run typecheck passes

---

#### US-048: Add loading states and skeletons
**Description:** As a user, I want visual feedback while data loads.

**Acceptance Criteria:**
- [ ] Create `src/components/ui/Skeleton.jsx` component
- [ ] Every screen that fetches data shows skeleton on initial load
- [ ] Skeletons match layout of actual content (cards, lists, etc.)
- [ ] Skeleton animation (pulse or shimmer)
- [ ] Loading spinner for button actions (login, save, etc.)
- [ ] Optimistic updates where appropriate (update UI before server response)
- [ ] npm run typecheck passes
- [ ] Verify in browser: refresh any data screen, see skeleton before content

---

#### US-049: Implement responsive design review
**Description:** As a user, I want the app to work well on all screen sizes.

**Acceptance Criteria:**
- [ ] All screens tested at: 320px (small phone), 375px (iPhone), 768px (tablet), 1024px+ (desktop)
- [ ] Navigation adapts: bottom tabs on mobile, sidebar on desktop
- [ ] Charts resize appropriately
- [ ] Tables scroll horizontally on mobile if needed
- [ ] Touch targets minimum 44px on mobile
- [ ] No horizontal scroll on any screen
- [ ] Modals full-screen on mobile, centered on desktop
- [ ] Verify in browser at each breakpoint

---

#### US-050: Add onboarding flow for new users
**Description:** As a new user, I want a guided introduction so I understand the app.

**Acceptance Criteria:**
- [ ] First-time users see onboarding modal (track `has_seen_onboarding` in user settings)
- [ ] 4-5 slides introducing key features:
  1. Welcome + app purpose
  2. Peptide Log + Calculator
  3. Encyclopedia + Safety
  4. Lifestyle optimization
  5. Get started CTA
- [ ] Skip button on all slides
- [ ] Progress dots showing current slide
- [ ] Final slide has "Complete Survey" CTA → links to existing goal survey
- [ ] After completion, mark `has_seen_onboarding = true`
- [ ] "Replay Onboarding" option in Settings
- [ ] npm run typecheck passes
- [ ] Verify in browser: clear user data, reload, see onboarding, complete it, don't see again

---

## Functional Requirements

### Core Platform
- FR-1: The system must authenticate users via email/password using Supabase Auth
- FR-2: The system must persist all user data to Supabase PostgreSQL database
- FR-3: The system must enforce Row Level Security so users only access their own data
- FR-4: The system must display loading states while fetching data
- FR-5: The system must display error states when operations fail

### Peptide Management
- FR-6: The system must allow users to add peptides to their log with: name, amount, water, recon date
- FR-7: The system must calculate reconstitution math: concentration and syringe units
- FR-8: The system must track remaining doses and vial expiration dates
- FR-9: The system must allow scheduling doses with date/time

### Encyclopedia & Safety
- FR-10: The system must display peptide reference data including mechanism, dosing, and stacks
- FR-11: The system must provide search and filter for encyclopedia entries
- FR-12: The system must check interactions between selected peptides and medications
- FR-13: The system must display interaction severity as: Safe, Caution, or Avoid
- FR-14: The system must show medical disclaimers on all recommendation screens

### Progress Tracking
- FR-15: The system must allow uploading progress photos with pose tags
- FR-16: The system must display side-by-side photo comparisons
- FR-17: The system must allow logging blood work biomarker results
- FR-18: The system must display biomarker trends over time with reference ranges

### Analytics
- FR-19: The system must calculate dose adherence rate as percentage of completed vs. scheduled
- FR-20: The system must track current and longest dose streaks
- FR-21: The system must display calendar heat map of adherence
- FR-22: The system must correlate health metrics with active protocols

### Automation
- FR-23: The system must send webhooks to user-configured n8n endpoint
- FR-24: The system must trigger reminders before scheduled doses
- FR-25: The system must alert when inventory is low or expiring

### Gamification
- FR-26: The system must track progress toward achievements
- FR-27: The system must unlock achievements when criteria met
- FR-28: The system must display celebration modal on achievement unlock
- FR-29: The system must display current streak prominently on home screen

### Templates
- FR-30: The system must display browsable protocol templates
- FR-31: The system must allow importing template to create user protocol
- FR-32: The system must allow rating and reviewing templates

### Lifestyle Optimization
- FR-33: The system must generate workout plans based on goals, protocol, and preferences
- FR-34: The system must generate cardio regimens based on protocol
- FR-35: The system must display food guidance based on active protocol
- FR-36: The system must generate meal plans with macro targets
- FR-37: The system must generate grocery lists from meal plans

---

## Non-Goals (Out of Scope)

- No native mobile app (React Native) — web/PWA only for v2.0
- No real-time chat or community forums
- No e-commerce or peptide purchasing integration
- No video consultations with healthcare providers
- No AI chatbot for protocol questions (encyclopedia only)
- No Apple Watch or wearable companion apps
- No offline-first architecture (requires internet)
- No multi-language/internationalization
- No white-labeling or B2B features
- No integration with EHR/medical record systems
- No automatic OCR of blood work PDFs (manual entry for v2.0)
- No direct API integration with Quest/Labcorp (manual entry for v2.0)

---

## Design Considerations

### Visual Design
- Maintain existing design system: Blue-600 primary, gradient backgrounds
- Cards with white background, rounded corners, subtle shadow
- Success states in green, warnings in yellow, errors in red
- Mobile-first responsive design
- Minimum touch target: 44px

### Component Reuse
- Existing components: Card, Button, Input, Badge from current codebase
- Add: Skeleton, Modal, Toast, Calendar, Chart components
- Use Lucide React for all icons (already installed)
- Use Recharts for all data visualizations (already available)

### Navigation
- Bottom tab navigation on mobile (max 5 tabs)
- Home, Log, Encyclopedia, Nutrition, Settings as primary tabs
- Secondary features accessed via Home screen cards or Settings

---

## Technical Considerations

### Dependencies to Add
- `@supabase/supabase-js` — Database and auth
- `date-fns` — Date manipulation
- `react-hot-toast` — Toast notifications
- `recharts` — Already available, confirm installed
- `react-router-dom` — Already available, confirm installed

### Database
- Supabase PostgreSQL with Row Level Security
- Edge Functions for webhooks and scheduled jobs
- pg_cron extension for scheduled tasks

### Authentication
- Supabase Auth with email/password
- JWT tokens stored in localStorage
- Auth state managed via React Context

### File Storage
- Supabase Storage for progress photos
- Private bucket with signed URLs
- Max file size: 10MB per photo

### External Integrations
- n8n webhooks via user-configured URLs
- Apple HealthKit and Google Fit APIs (future consideration for native wrapper)

### Performance
- Lazy load screens with React.lazy() and Suspense
- Paginate large lists (doses, photos) — 20 items per page
- Cache encyclopedia data (changes infrequently)
- Debounce search inputs (300ms)

---

## Success Metrics

- DAU/MAU ratio > 40%
- 7-day retention > 35%
- Average doses logged per active user per week > 10
- Feature adoption (new features used within 30 days) > 25%
- Users with active streak > 7 days: > 30%
- Encyclopedia pages viewed per user per month > 5
- Protocol template adoption rate > 40%
- NPS score > 40

---

## Open Questions

1. Should health sync (Apple Health/Google Fit) be implemented via a React Native wrapper or web-only APIs where available?
2. What is the moderation process for community-submitted protocol templates?
3. Should the meal plan generator use a pre-built meal database or integrate with an external nutrition API?
4. How should we handle users who want to use the app without creating an account (anonymous/guest mode)?
5. What is the data retention policy for progress photos and health data?
6. Should workout exercises include video demonstrations, and if so, where will videos be hosted?
7. How will the app handle timezone differences for scheduled doses and reminders?

---

## Implementation Order

Based on dependencies and user value:

**Phase 1 (Weeks 1-4):** Foundation + Encyclopedia + Interaction Checker
- US-001 → US-003 (Supabase setup, auth, migration)
- US-004 → US-008 (Encyclopedia)
- US-009 → US-011 (Interaction Checker)

**Phase 2 (Weeks 5-8):** Progress Tracking + Analytics
- US-012 → US-014 (Progress Photos)
- US-015 → US-017 (Blood Work)
- US-018 → US-020 (Analytics Dashboard)

**Phase 3 (Weeks 9-12):** Automation + Health Sync
- US-021 → US-024 (n8n Webhooks)
- US-025 → US-027 (Health Integrations)

**Phase 4 (Weeks 13-16):** Gamification + Templates
- US-028 → US-031 (Achievements & Streaks)
- US-032 → US-035 (Protocol Templates)

**Phase 5 (Weeks 17-22):** Lifestyle Optimization
- US-036 → US-039 (Workouts)
- US-040 → US-041 (Cardio)
- US-042 → US-046 (Nutrition & Meals)

**Phase 6 (Weeks 23-24):** Polish
- US-047 → US-050 (Error handling, loading states, responsive, onboarding)

---

*End of PRD*
