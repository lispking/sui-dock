#!/usr/bin/env bash
set -euo pipefail

NETWORK="${1:-testnet}"

if ! command -v sui >/dev/null 2>&1; then
  echo "sui CLI is required."
  exit 1
fi

if ! command -v jq >/dev/null 2>&1; then
  echo "jq is required to parse publish output."
  exit 1
fi

if ! sui client --json envs | jq -e --arg env "${NETWORK}" '.[0] | any(.alias == $env)' >/dev/null; then
  echo "Sui env '${NETWORK}' is not configured."
  echo "Run 'sui client envs' to list available env aliases."
  echo "Add one via: sui client new-env --alias ${NETWORK} --rpc <RPC_URL>"
  exit 1
fi

PUBLISH_JSON="$(mktemp "${TMPDIR:-/tmp}/sui_dock_publish.json")"

echo "Publishing sui_dock to ${NETWORK}..."
sui client --client.env "${NETWORK}" publish \
  --gas-budget 200000000 \
  --json \
  --skip-dependency-verification \
  . > "${PUBLISH_JSON}"

PACKAGE_ID="$(jq -r '[.objectChanges[] | select(.type == "published") | .packageId][0] // empty' "${PUBLISH_JSON}")"
CONFIG_ID="$(jq -r --arg package_id "${PACKAGE_ID}" '[.objectChanges[] | select(.objectType == ($package_id + "::config::Config")) | .objectId][0] // empty' "${PUBLISH_JSON}")"
BLACKLIST_ID="$(jq -r --arg package_id "${PACKAGE_ID}" '[.objectChanges[] | select(.objectType == ($package_id + "::blacklist::Blacklist")) | .objectId][0] // empty' "${PUBLISH_JSON}")"
ADMIN_ADDRESS="$(jq -r --arg package_id "${PACKAGE_ID}" '[.objectChanges[] | select(.objectType == ($package_id + "::admin::AdminCap")) | .owner.AddressOwner][0] // empty' "${PUBLISH_JSON}")"

echo
echo "Publish finished."
echo "Raw publish JSON saved at: ${PUBLISH_JSON}"

if [ -z "${PACKAGE_ID}" ] || [ -z "${CONFIG_ID}" ] || [ -z "${BLACKLIST_ID}" ] || [ -z "${ADMIN_ADDRESS}" ]; then
  echo
  echo "Warning: failed to extract one or more env values from publish JSON."
  echo "Please inspect: ${PUBLISH_JSON}"
  exit 1
fi

echo
echo "Copy the following into apps/web/.env:"
cat <<EOF
VITE_SUI_DOCK_PACKAGE_ID=${PACKAGE_ID}
VITE_SUI_DOCK_CONFIG_ID=${CONFIG_ID}
VITE_SUI_DOCK_BLACKLIST_ID=${BLACKLIST_ID}
VITE_SUI_DOCK_ADMIN_ADDRESS=${ADMIN_ADDRESS}
EOF
