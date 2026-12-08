# Ready, Set, Cook!-Inspired Mobile Game — Execution Plan

## 1. Goal & Constraints
- Build a **gameplay-inspired, legally original** mobile co-op cooking game (not a 1:1 asset/name clone).
- No copied branding, logos, art, audio, maps, UI, or proprietary content from *Ready, Set, Cook!*.
- Target experience: fast-paced 2–4 player cooperative kitchen gameplay with private room-code sessions.

## 2. Locked Decisions
- **Platform**: Mobile only (iOS + Android), Expo React Native + TypeScript (New Architecture).
- **Backend**: Colyseus (authoritative realtime gameplay) + Supabase (Auth/Postgres/Storage).
- **Multiplayer model**: Private room codes only; no public matchmaking.
- **MVP gameplay**: Diner co-op only.
- **Identity**: Email/social auth via Supabase Auth.
- **Art direction**: Original 2D cartoon top-down style.

## 3. Product Scope

### MVP (Must Have)
- Supabase email/social sign-in, session restore, basic profile.
- Lobby: create private room, 6-char room code, join by code, ready/start, 2–4 players.
- Diner theme: 2–3 levels with target scores and 1–3 star ratings.
- Core loop: customer orders -> prep/cook/plate/serve -> score/tips/combo/penalties.
- Kitchen mechanics: movement, collision, pickup/drop, chop/cook, burn timer, trash/sink basics, limited counters.
- Authoritative server simulation, reconnect window, match summary.
- Basic chef customization (color/hat) saved to profile.
- Original 2D cartoon assets, SFX/music, mobile HUD/tutorial.

### Post-MVP (Deferred)
- Cook-off competitive mode.
- Beach House/Mall themes, Pizza/Buffet mechanics.
- Cafe Sakura mini-mode/event.
- Progression/chests/unlocks economy depth.
- Spectator/cheer, emotes/chat moderation, leaderboards/live ops.

## 4. Recommended Tech Stack
| Layer | Choice | Purpose |
|---|---|---|
| Client app | Expo React Native, TypeScript | Cross-platform mobile app, fast iteration |
| Rendering | `@shopify/react-native-skia` | Native GPU 2D canvas for game world |
| Game loop/UI thread | `react-native-reanimated` (`useFrameCallback`) | Smooth frame loop and worklet-friendly updates |
| Input | `react-native-gesture-handler` | Touch/gesture controls |
| Realtime gameplay | Colyseus (Node.js/TS) | Authoritative rooms, state sync, reconnect |
| Auth/DB/Storage | Supabase | Email/social auth, profiles, matches, configs, assets |
| Shared contracts | TypeScript + Zod schemas | Shared protocol/map/recipe validation |
| Testing | Vitest/Jest, Colyseus test harness, Maestro/Detox | Unit, sim, integration, mobile smoke/E2E |
| Observability | Sentry + PostHog/Amplitude | Crashes, performance, gameplay analytics |
| CI/CD | GitHub Actions + EAS Build/Update | Automated checks and mobile delivery |

## 5. Architecture

```text
[Mobile Client - Expo RN]
  Auth/Lobby/UI (RN screens)
  Game Renderer (Skia)
  Input + Prediction + Reconciliation
            |
            | WebSocket (Colyseus)
            v
[Authoritative Game Server - Colyseus]
  Room Manager (private code rooms)
  Fixed-tick Simulation (20 TPS)
  Validation: movement, interaction, ownership, scoring
  Snapshot/Patch/Event Broadcast
            |
            | Service role / trusted API
            v
[Supabase]
  Auth (email/social)
  Postgres (profiles, cosmetics, matches, stats)
  Storage/CDN (original assets, level configs)
```

### Authority Rules
- Server is source of truth for orders, timers, item state, scoring, and match outcome.
- Client sends intents only; no client-authoritative score or inventory mutation.
- Local movement may be predicted for responsiveness; interactions are server-confirmed.

## 6. Repository Structure

```text
/
  apps/
    mobile/
      src/auth/          # Supabase auth/session/profile bootstrap
      src/lobby/         # create/join private room code, ready flow
      src/game/          # Skia rendering, entities, animations, HUD bridge
      src/net/           # Colyseus client, prediction/reconciliation
      src/ui/            # menus, settings, match summary
      assets/            # original sprites/audio/fonts
  server/
    src/rooms/           # Colyseus room handlers
    src/systems/         # movement, interactions, recipes, orders, scoring
    src/state/           # schema/state definitions
    src/services/        # Supabase persistence/service integration
  packages/
    shared/              # protocol types, constants, zod schemas
    game-logic/          # deterministic pure simulation logic
  tools/                 # map/asset pipeline scripts
  docs/                  # GDD, protocol, balancing notes
  .github/workflows/     # CI
```

## 7. Core Gameplay Design (MVP)

### Player Loop
1. Players authenticate and join a private Diner room by code.
2. Match starts; customers spawn with orders and patience timers.
3. Players pick up ingredients, process them at stations, plate, and serve.
4. Correct, fast service increases score/combo/tips; mistakes/burns/expired orders penalize.
5. Team reaches 1–3 stars based on target score before timer ends.

### Diner Mechanics
- **Stations**: ingredient crate, counter, cutting board, stove/pan, plate station, serve/pass, trash, sink (MVP-simple).
- **Item FSM**: `raw -> chopped -> cooking -> cooked -> burnt`; invalid transitions rejected by server.
- **Constraints**: one carried item, limited counter slots, station occupancy/locks, interaction radius.
- **Orders**: recipe templates, random weighted spawn by difficulty, patience decay.
- **Scoring**: base + speed tip + combo bonus - burn/wrong/expired penalties.

## 8. Multiplayer & Netcode Plan

### Room Model
- Private room code maps to Colyseus room; room not publicly listable.
- Max 4 players, ready/start flow, reconnect token with 60s grace period.
- Host rules: simplest MVP is host-start; define host-leave behavior explicitly (end lobby or migrate host).

### Protocol (Shared Types)
- **Client -> Server**: `authJoin`, `inputMove`, `interact`, `emote`, `ping`.
- **Server -> Client**: `welcome`, `statePatch/snapshot`, `gameEvent`, `scoreUpdate`, `matchEnd`, `error`.
- Every gameplay message includes `roomId`, `playerId`, `seq`, and `serverTick`.

### Simulation
- Server fixed tick: 20 TPS.
- Client render: 60 FPS; interpolation for remote players.
- Local movement prediction with server ack/reconciliation.
- Interactions/cooking/scoring resolved server-side only.
- Deterministic shared logic where possible; seeded RNG for order generation.

### Validation / Anti-Abuse
- Rate-limit inputs/actions.
- Validate interaction distance, station availability, item ownership, recipe transition legality.
- Never trust client-reported score, timers, or inventory.

## 9. Supabase Data Model (Initial)

```text
profiles
  user_id (pk, fk auth.users)
  display_name
  avatar_config jsonb
  xp int
  coins int
  created_at timestamptz

cosmetics
  id pk
  type text              # color, hat, etc.
  asset_key text
  unlock_rule jsonb

user_cosmetics
  user_id fk
  cosmetic_id fk
  equipped bool
  unlocked_at timestamptz

matches
  id pk
  room_code text
  mode text              # diner_coop
  level_id text
  seed bigint
  started_at timestamptz
  ended_at timestamptz
  result jsonb

match_players
  match_id fk
  user_id fk
  score int
  stars int
  stats jsonb
```

### Security
- Enable RLS on user-owned tables; users can read/update only their own profile/cosmetics.
- Match writes should go through server/service role or trusted RPC.
- Store only necessary auth/profile data; follow Supabase Auth provider best practices.

## 10. Client Implementation Notes
- Keep gameplay state out of React render path; use refs/shared values/worklets for frame updates.
- Use Skia atlases/sprite batching for characters, items, stations, and effects.
- Separate authoritative state, predicted state, and visual-only state (animations/audio).
- Mobile performance targets: 60 FPS render, stable 20 TPS sim, responsive controls on mid/low-end Android.
- Asset pipeline: original cartoon spritesheets, tile maps, audio cues; versioned configs.

## 11. Testing & QA
| Area | Method | Target |
|---|---|---|
| Game logic | Vitest/Jest unit tests | Recipe FSM, scoring, timers, validators |
| Determinism | Seeded sim replay tests | Same inputs + seed => same result |
| Multiplayer | Colyseus integration tests | Join/start/reconnect/invalid action handling |
| Network conditions | Latency/loss simulation | Playable at 100–250ms RTT, 1–5% loss |
| Mobile UX/E2E | Maestro/Detox smoke tests | Auth, create/join code, play, match end |
| Performance | Device profiling | FPS/memory/battery sanity on Android+iOS |
| Release | CI + EAS builds | Lint, typecheck, tests, iOS/Android internal builds |

## 12. Delivery Milestones
| Phase | Estimate | Deliverables | Exit Criteria |
|---|---:|---|---|
| P0 Foundation | 1 week | Monorepo, Expo, Colyseus, Supabase, shared protocol, CI/EAS baseline | User can auth and connect to dev room |
| P1 Core Diner Loop | 2 weeks | Movement, stations, item FSM, orders, scoring, HUD | Single-device/local playable Diner level |
| P2 Private Multiplayer | 2 weeks | Room codes, 2–4 player sync, authoritative interactions, reconnect | 4-player private match completes reliably |
| P3 MVP Polish | 2 weeks | 2–3 levels, original art/audio, customization, profile persistence, tutorial | Internal iOS/Android MVP build playable |
| P4 Beta Hardening | 1 week | Telemetry, balancing, bugfix, chaos/load tests | Stable beta candidate with crash/perf gates |

## 13. Risks & Mitigations
- **RN performance limits**: Use Skia/Reanimated worklets, atlas batching, object pooling; profile early on low-end Android.
- **Multiplayer desync**: Authoritative server, shared deterministic logic, sequence/tick reconciliation, replay tests.
- **Scope creep**: Keep MVP to Diner co-op; backlog all extra themes/modes.
- **Auth/onboarding friction**: Support email + Apple/Google, session restore, clear error states.
- **Legal/IP risk**: Original title/art/audio/UI; no Facebook/Messenger platform dependency or copied RSC content.

## 14. Immediate Next Build Steps
1. Initialize monorepo (`apps/mobile`, `server`, `packages/shared`, `packages/game-logic`).
2. Scaffold Expo RN app and Colyseus server with shared TypeScript config.
3. Configure Supabase project: Auth providers, profiles table, RLS, environment variables.
4. Define shared protocol/schema for room join, movement, interaction, and state patches.
5. Implement Diner MVP vertical slice: one map, two recipes, 2-player private room.
