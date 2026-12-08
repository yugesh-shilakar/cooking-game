# Development

## Prereqs
- Node.js 20+ (repo tested with Node 26/npm 11 available on machine)
- npm
- Expo Go / Android emulator / iOS simulator
- Supabase project
- Colyseus server running locally

## Install
```bash
npm install
```

## Env
- Copy `apps/mobile/.env.example` to `apps/mobile/.env`
- Copy `server/.env.example` to `server/.env`
- Fill Supabase and Colyseus values.

## Run
```bash
npm run dev:server
npm run dev:mobile
```

For Android emulator, `EXPO_PUBLIC_COLYSEUS_URL=ws://10.0.2.2:2567`.
For physical device, use your LAN IP.

## Verify
```bash
npm run typecheck
npm test
```

## Current MVP Status
- Monorepo scaffolded.
- Shared protocol + deterministic game-logic basics.
- Colyseus DinerRoom with private room codes and authoritative tick.
- Expo app skeleton: Supabase email auth, lobby create/join by code, basic Skia/HUD/controls.
- Supabase schema placeholder. Production hardening, full recipe coverage, art/audio, and reconnect/persistence need completion.
