# SuiDock Move Package (`sui_dock`)

## Modules

- `admin.move`: `AdminCap` capability object
- `config.move`: AdminCap + global config (`listing_stake_amount`)
- `blacklist.move`: blocked publisher list
- `app_market.move`: publish/delist/withdraw stake
- `task_board.move`: task escrow/claim/complete/release

## Prerequisites

- Sui CLI
- jq

## Test

```bash
sui move test
```

## Publish (Testnet)

```bash
./scripts/publish.sh testnet
```

The `testnet` value is a Sui CLI env alias (from `sui client envs`).

After publish, the script:

1. Saves full publish JSON to a temp file and prints its path.
2. Extracts required IDs from publish result.
3. Prints a ready-to-copy `.env` block for `apps/web/.env`.

Variables printed by the script:

- `VITE_SUI_DOCK_PACKAGE_ID`
- `VITE_SUI_DOCK_CONFIG_ID`
- `VITE_SUI_DOCK_BLACKLIST_ID`
- `VITE_SUI_DOCK_ADMIN_ADDRESS`

Example output:

```env
VITE_SUI_DOCK_PACKAGE_ID=0x...
VITE_SUI_DOCK_CONFIG_ID=0x...
VITE_SUI_DOCK_BLACKLIST_ID=0x...
VITE_SUI_DOCK_ADMIN_ADDRESS=0x...
```
