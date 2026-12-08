# Coop Kitchen (Ready, Set, Cook!-Inspired)

Original, gameplay-inspired mobile co-op cooking game prototype. Not affiliated with or a clone of Ready, Set, Cook!/Facebook/Messenger assets.

## Locked MVP
- Mobile only: Expo React Native (iOS/Android)
- Authoritative multiplayer: Colyseus
- Auth/persistence: Supabase
- Private room codes only (2–4 players)
- Diner co-op MVP
- Email/social auth
- Original 2D cartoon art direction

## Workspace
- `apps/mobile` - Expo client
- `server` - Colyseus authoritative server
- `packages/shared` - shared protocol/types
- `packages/game-logic` - deterministic core logic
- `supabase` - schema and setup notes
- `docs` - dev docs
- `READY_SET_COOK_CLONE_PLAN.md` - full plan

## Quick Start
1. `npm install`
2. Copy env examples in `apps/mobile` and `server`
3. `npm run dev:server`
4. `npm run dev:mobile`

See `docs/DEVELOPMENT.md`.
