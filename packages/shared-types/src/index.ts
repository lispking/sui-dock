export const DEFAULT_NETWORK = "testnet" as const;

export const TASK_STATUS = {
  OPEN: "OPEN",
  CLAIMED: "CLAIMED",
  COMPLETED: "COMPLETED",
  RELEASED: "RELEASED",
  CANCELLED: "CANCELLED"
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const LISTING_STATUS = {
  ACTIVE: "ACTIVE",
  DELISTED: "DELISTED"
} as const;

export type ListingStatus = (typeof LISTING_STATUS)[keyof typeof LISTING_STATUS];

export type SuiAddress = `0x${string}`;

export interface Task {
  id: string;
  creator: SuiAddress;
  claimer?: SuiAddress;
  title: string;
  description: string;
  rewardMist: string;
  deadlineTs?: string;
  status: TaskStatus;
  createdAtTs: string;
}

export interface AppListing {
  id: string;
  owner: SuiAddress;
  name: string;
  description: string;
  iconUrl: string;
  launchUrl: string;
  category: string;
  stakeMist: string;
  status: ListingStatus;
  createdAtTs: string;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  rewardMist: string;
  deadlineTs?: string;
}

export interface PublishAppInput {
  name: string;
  description: string;
  iconUrl: string;
  launchUrl: string;
  category: string;
}

export interface ContractConfig {
  packageId: string;
  configObjectId: string;
  blacklistObjectId: string;
}

export const MIST_PER_SUI = 1_000_000_000n;

export function mistToSui(mist: string | bigint): string {
  const raw = typeof mist === "bigint" ? mist : BigInt(mist || "0");
  const integer = raw / MIST_PER_SUI;
  const decimal = raw % MIST_PER_SUI;
  if (decimal === 0n) return integer.toString();
  return `${integer}.${decimal.toString().padStart(9, "0").replace(/0+$/, "")}`;
}

export function suiToMist(sui: string): string {
  const [intPart = "0", decPart = ""] = sui.trim().split(".");
  const normalizedDec = `${decPart}000000000`.slice(0, 9);
  return (BigInt(intPart || "0") * MIST_PER_SUI + BigInt(normalizedDec || "0")).toString();
}
