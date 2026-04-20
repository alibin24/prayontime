# PrayerOnTime

A calm, reverent Muslim prayer tracker for iOS and Android — built with Expo + React Native + TypeScript.

Five daily prayers, persistent notifications at each prayer time, streak tracking, Hijri date, Qada counter, and a learn section for the basics of salah. All data stays on your device.

## Quick start

```bash
cd PrayerOnTime
npm install
npx expo start
```

A QR code prints in the terminal.

### Running on your phone with Expo Go (recommended for fastest first look)

1. Install **Expo Go** from the App Store (iOS) or Play Store (Android).
2. Make sure your phone and computer are on the same Wi-Fi network.
3. From the `PrayerOnTime` directory, run:

   ```bash
   npx expo start
   ```

4. **iPhone** — open the Camera app and point it at the QR code in the terminal. Tap the "Open with Expo Go" banner.
5. **Android** — open Expo Go and tap **Scan QR code**. Point at the QR code.

Expo Go has some limitations for native features:
- iOS **Time-Sensitive notifications** require a development build (below) — Expo Go will still deliver the notification, just without the higher priority banner treatment.
- Android **ongoing (sticky)** notifications require a development build.
- Background notification action handling (tapping "I prayed" while the app is killed) also requires a development build.

### Running a development build (full native functionality)

Once you've installed the Expo Dev Client once on your device, you can use all native features:

```bash
# One-time per device
npx expo run:ios        # builds & installs on a connected iPhone or simulator
npx expo run:android    # builds & installs on a connected Android device or emulator
```

Then on subsequent runs:

```bash
npx expo start --dev-client
```

## Project structure

```
app/                    # expo-router screens
  _layout.tsx           # Root Stack — registers tabs + modals
  (tabs)/               # Tab bar: Today / History / Learn / Settings
    _layout.tsx
    index.tsx           # Today — countdown, 5 prayer rows, streak card
    history.tsx         # Monthly calendar grid
    learn.tsx           # Collapsible educational sections
    settings.tsx        # Calc method, Asr, offsets, location, notifications, theme
  donate.tsx            # "Support the developer" screen
  day-detail.tsx        # Tapping a day in history
  qada.tsx              # Make up missed prayers
components/             # Reusable UI pieces
  PrayerRow.tsx
  CountdownCard.tsx
  StreakCard.tsx
  CalendarGrid.tsx
  AppText.tsx           # Themed Text with type-scale variants
  haptic-tab.tsx
lib/                    # All non-UI logic
  types.ts              # Types + prayer/method constants
  storage.ts            # AsyncStorage wrapper (settings, log, qada, streak)
  prayer-times.ts       # Aladhan API client + per-day cache
  notifications.ts      # Schedule / cancel / snooze / response handling
  streak.ts             # Consecutive-day streak recomputation
  qada.ts               # Qada counter + auto-processing of past days
  location.ts           # Permission + reverse-geocode
  date.ts               # Date helpers
content/
  learn.ts              # Single source of truth for Learn tab text (TODO markers)
theme/
  colors.ts             # Emerald/cream light theme + midnight/gold dark theme
  typography.ts         # Type scale (Amiri serif + Inter sans)
  ThemeProvider.tsx     # Context with light / dark / auto mode
```

## Features

- **Today** — current city, Gregorian + Hijri date, countdown to the next prayer, five prayer rows with tap-to-toggle prayed (long-press for qada), streak card.
- **Notifications** — local notifications at each prayer time with "I prayed" and "Remind me in 15 min" action buttons. Android: dedicated per-prayer high-priority channel + sticky ongoing flag (platform limitations noted in code). iOS: `interruptionLevel: 'timeSensitive'` + re-deliveries at +15, +30, +45 min until the user confirms.
- **Calculation methods** — ICNA / ISNA, Muslim World League, Egyptian, Umm al-Qura, Karachi, Dubai, Qatar, Kuwait, Singapore, Turkey (Diyanet), Tehran, Moonsighting Committee. Asr juristic method toggle (Standard / Hanafi). Per-prayer minute offsets (±30 min).
- **History** — monthly calendar grid, color-coded: green = all 5, yellow = some, red = none, dim = upcoming. Tap a day to see per-prayer detail and edit retroactively.
- **Qada tracker** — auto-increments for past days whose prayers were left unmarked. "Made up" button decrements. Accessible from Settings.
- **Learn** — seven collapsible sections. All text lives in `content/learn.ts` — **edit that file alone** to update the content, no UI changes needed.
- **Settings** — calculation method, Asr juristic, per-prayer offsets, location refresh, per-prayer notifications toggles, theme (light / dark / auto).
- **Donate** — "Support the developer" screen with three placeholder links. URLs are `null` in `app/donate.tsx` — replace them before shipping.
- **Privacy** — no backend, no analytics. Prayer times are fetched from the free Aladhan API using only your coordinates.

## Testing notifications quickly

To verify a notification fires at the right time:

1. Open **Settings → Per-prayer offsets** and set any prayer's offset to a small negative number that makes its effective time 1-2 minutes in the future.
2. Background the app.
3. Wait for the notification to arrive.
4. Tap **"I prayed"** — the notification should dismiss and that prayer should show as "prayed" in Today.
5. Tap **"Remind me in 15 min"** instead to verify the snooze flow.

Reset offsets to 0 when you're done.

## Things Farha still needs to provide

Search the repo for `TODO: Farha will provide content` to see:

- Educational text for each of the seven Learn sections → `content/learn.ts`
- Real donation URLs (PayPal, Buy Me A Coffee, Other) → `app/donate.tsx`

These are the only places that need content before shipping.

## Platform notes

**Android ongoing notifications.** We set `sticky: true` and use a high-priority per-prayer channel. On recent Android versions users can still dismiss a notification via long-press settings — true non-dismissable behavior requires a foreground service, which is outside the Expo managed workflow. The iOS equivalent is further constrained: Apple does not allow non-dismissable notifications at all, so we use time-sensitive interruption level plus re-deliveries at +15 / +30 / +45 min as the closest-available behavior.

**Background action handling.** Tapping an action button when the app is already open or recently backgrounded works immediately. If the app was fully killed, the response is queued and processed when the app is next opened. Full foreground-service-based action handling while killed is out of scope for v1.

## Scripts

```bash
npm start           # expo start
npm run ios         # expo start --ios
npm run android     # expo start --android
npm run lint        # expo lint
npx tsc --noEmit    # TypeScript check
```
