import type { ContractConfig } from "@sui-dock/shared-types";

export const CONTRACTS: ContractConfig = {
  packageId: import.meta.env.VITE_SUI_DOCK_PACKAGE_ID ?? "0x0",
  configObjectId: import.meta.env.VITE_SUI_DOCK_CONFIG_ID ?? "0x0",
  blacklistObjectId: import.meta.env.VITE_SUI_DOCK_BLACKLIST_ID ?? "0x0"
};

export const ADMIN_ADDRESS = (import.meta.env.VITE_SUI_DOCK_ADMIN_ADDRESS ?? "0x0").toLowerCase();
