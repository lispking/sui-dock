# SuiDock

SuiDock is a decentralized task board and app marketplace on Sui.

## Tech Stack

- pnpm monorepo
- Vite 7 + React 19 + TypeScript
- Sui Move smart contracts
- Frontend directly calling Sui RPC (no backend)

## Repository Layout

- `apps/web`: web app
- `packages/shared-types`: shared enums, constants, and type definitions
- `packages/sui-client`: Sui transaction and query wrapper
- `contracts/sui_dock`: Move package for task board and app market

## Prerequisites

- Node.js 20+
- pnpm 10+
- Sui CLI
- jq

## Install

```bash
pnpm install
```

## Run Web App

```bash
pnpm dev
```

Default network is Sui Testnet.

## Publish Contracts and Configure Web

1. Publish Move package:

```bash
cd contracts/sui_dock
./scripts/publish.sh testnet
```

2. The script prints a ready-to-copy env block. Copy it into `apps/web/.env`.
3. Start the web app and connect wallet.

You can use `apps/web/.env.example` as a template.

## Test and Build

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm move:test
```

## License

Apache 2.0 License. See [LICENSE](./LICENSE) for details.
