Title: Integrate OpenAI API for generating personalized wellness plans

Summary
- Add OpenAI SDK integration for AI-powered wellness plan generation
- Create aiService.ts with prompt engineering and mock fallback
- Implement PlansContext for in-memory plan storage
- Enhance PlansScreen with react-native-paper cards and expandable sections
- Add Generate Plan button on HomeScreen with loading animation
- Set up environment variable handling with babel-plugin-inline-dotenv
- Write comprehensive tests for AI service with mocked API calls

Details

OpenAI Integration & AI Service
- Installed `openai` SDK (official OpenAI client library)
- Created `src/services/aiService.ts` with:
  - `generateWellnessPlan(profile)` function that calls OpenAI GPT-3.5-turbo
  - Personalized prompt engineering using user profile data (name, age, goals, fitness level, focus area)
  - AI response parser that converts markdown sections into structured `WellnessPlan` with `PlanSection[]`
  - Icon mapping for sections (morning routine, exercise, nutrition, mental wellness, evening routine)
  - Mock plan generator as fallback when API key is missing or API fails
  - Error handling with automatic fallback to ensure user always gets a plan
- Plan structure: `{ id, title, createdAt, sections: [{ title, icon, items: string[] }] }`

Environment Variable Setup
- Installed `babel-plugin-inline-dotenv` for .env support in React Native/Expo
- Updated `babel.config.js` to include inline-dotenv plugin
- Created `.env.example` with placeholder for `OPENAI_API_KEY`
- Added `.env` to `.gitignore` to prevent API key leaks
- API key accessed via `process.env.OPENAI_API_KEY` in aiService
- Graceful fallback to mock plan if key is missing, invalid, or placeholder

PlansContext for In-Memory Storage
- Created `src/contexts/PlansContext.tsx` with:
  - `plans: WellnessPlan[]` state (array of generated plans)
  - `addPlan(plan)` - adds new plan to top of list
  - `removePlan(id)` - removes plan by ID
  - `clearPlans()` - resets all plans
- Added `PlansProvider` to App.tsx provider stack
- `usePlans()` hook for easy access across components

HomeScreen Enhancements
- Added "Generate My Plan" button with AI sparkles icon
- Loading state with `ActivityIndicator` while generating plan
- Profile validation before generation (requires name, age, goals)
- Calls `generateWellnessPlan(profile)` from AI service
- Adds generated plan to PlansContext
- Shows success toast and navigates to Plans tab after generation
- Haptic feedback on button press and success
- Button animation (scale pulse) on press using Reanimated
- Disabled state during generation to prevent duplicate requests

PlansScreen with Beautiful Cards
- Completely rewritten with react-native-paper `Card` component
- Displays all generated plans from PlansContext
- Each plan card shows:
  - Plan title (personalized with user name and focus area)
  - Generation date
  - Expandable sections with icons (morning, exercise, nutrition, mental, evening)
  - Section items as bullet list with checkmark icons
- Expandable sections: tap section header to expand/collapse
- Icon theming per section using Ionicons
- Empty state with large calendar icon and helpful message
- Gradient background matching app theme
- Smooth animations and shadows for depth

UI Components
- Installed `react-native-paper` for Material Design components
- Used `Card` component for plan display
- Integrated with existing theme colors (primary, card, border, text, muted)
- Consistent styling with rest of app (Roboto fonts, rounded corners, shadows)

Tests for AI Service
- Created `__tests__/services/aiService.test.ts` with Jest
- Mocked OpenAI SDK using `jest.mock('openai')`
- Test cases:
  - Mock plan generation when API key is missing
  - Mock plan generation when API key is placeholder
  - OpenAI API call with valid key (verifies prompt content)
  - Fallback to mock when API fails
  - Beginner vs. Advanced fitness level content variations
- 6 test cases covering all scenarios
- Tests verify plan structure, sections, and personalization

Security & Best Practices
- No API keys hardcoded in code
- `.env` ignored by git
- `.env.example` provided for developers with instructions
- `dangerouslyAllowBrowser: true` flag for OpenAI (required for React Native)
- Graceful degradation: app works without API key (uses mock plans)
- Console warnings for missing API keys (dev-friendly)

Dependencies Added
- `openai` - Official OpenAI SDK
- `react-native-paper` - Material Design components for React Native
- `babel-plugin-inline-dotenv` (dev) - Environment variable support

User Flow
1. User completes profile on Profile screen
2. User returns to Home screen
3. User taps "Generate My Plan" button
4. Loading spinner appears with "Generating..." text
5. AI service calls OpenAI with personalized prompt
6. Generated plan added to PlansContext
7. Success toast appears: "Plan Generated!"
8. App navigates to Plans tab automatically
9. User sees plan card with expandable sections
10. User taps section headers to view recommendations

Fallback Behavior
- If API key missing → mock plan generated immediately
- If API key invalid → mock plan generated immediately
- If API call fails → mock plan generated as fallback
- Mock plans are high-quality with 5 sections and fitness-level-appropriate exercises
- User always gets a plan regardless of API status

Notes
- All state remains in-memory via Context API (no persistence)
- API calls use GPT-3.5-turbo for cost efficiency
- Prompt is concise (~150 tokens) to minimize API costs
- Plans generated on-demand (not pre-generated)
- Multiple plans can be generated and stored in memory
- Plans tab shows all generated plans in chronological order (newest first)


₍ᐢ•(ܫ)•ᐢ₎ Generated by [Capy](https://capy.ai) ([view task](https://capy.ai/project/63db9e66-3029-4e51-86ae-1f825805ae8c/task/0094a985-8351-4151-b80d-79956d832eed))