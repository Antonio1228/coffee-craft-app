# Coffee Craft

Coffee Craft is an Expo React Native app for learning coffee recipes, running guided brew timers, keeping tasting logs, and sharing recipes through a Supabase-backed community layer.

## Portfolio highlights

- Built as a full mobile product, not a single demo screen: recipes, timers, logs, community, achievements, and release docs are all present.
- Uses TypeScript models across recipe data, tasting scores, custom recipes, brew entries, achievements, and Supabase community records.
- Separates local-first features from cloud-backed features so the app can run in demo mode without a Supabase project.
- Includes mobile release planning docs for store copy, privacy policy, screenshot scripts, production build flow, and device QA.

## Features

- 50+ coffee recipes across pour-over, immersion, espresso, milk drinks, and creative drinks.
- Guided brew timer with total and per-step elapsed time, pause/resume, and manual step advancement with vibration cues. See the [timer QA checklist](docs/device-qa-flow.md#2a-引導計時器回歸驗收不需要社群帳號).
- Five-axis tasting scores for aroma, sweetness, acidity, bitterness, and body.
- Brew journal with parameters, notes, and statistics.
- Custom recipe CRUD for personal recipes.
- Supabase-powered community recipe sharing and likes.
- Achievement system covering learning, exploration, brewing, and community behavior.
- Responsive iPad layout with adaptive 1/2/3-column views.

## Tech stack

- Expo 54 + React Native 0.81
- TypeScript 5.9
- Supabase Postgres + RLS for optional community features
- AsyncStorage for local persistence
- EAS Build for iOS/Android release builds

## Local setup

```bash
git clone https://github.com/Antonio1228/coffee-craft-app.git
cd coffee-craft-app
npm install
```

Run with a development build:

```bash
npx eas build --profile development --platform ios
npx eas build --profile development --platform android
npx expo start --dev-client
```

Run in Expo Go with limited native-module support:

```bash
npx expo start
```

## Environment

Community features are optional. To enable them, create a Supabase project, enable anonymous sign-in, run `supabase/init_community_recipes.sql`, and set:

```env
EXPO_PUBLIC_SUPABASE_URL=your_data_api_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
EXPO_PUBLIC_DEMO_MODE=false
```

For local portfolio review without cloud setup:

```env
EXPO_PUBLIC_DEMO_MODE=true
```

## Project structure

```text
App.tsx                         # App shell and tab navigation
index.tsx                       # SafeAreaProvider entry point
src/components/                 # Recipe cards, modals, timers, logs, achievements
src/hooks/                      # Storage, custom recipes, brew logs, community, scores
src/data/recipes.ts             # Built-in recipe catalog
src/services/communityService.ts# Supabase/mock service layer
src/lib/supabase.ts             # Supabase client setup
src/types/                      # Shared TypeScript types
supabase/                       # Community schema setup
```

## Release documentation

- `docs/store-copy-draft.md`
- `docs/store-assets-checklist.md`
- `docs/store-screenshot-script.md`
- `docs/release-version-build-plan.md`
- `docs/production-release-cheatsheet.md`
- `docs/privacy-policy.md`
- `docs/device-qa-flow.md`

## Portfolio note

This repository is published for portfolio review. Secrets and production credentials should be provided through local `.env` files or platform secrets only.
