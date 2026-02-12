import { createSuiDockClient } from "@sui-dock/sui-client";
import { CONTRACTS } from "../config/contracts";

export const suiDockClient = createSuiDockClient({
  network: "testnet",
  config: CONTRACTS
});
