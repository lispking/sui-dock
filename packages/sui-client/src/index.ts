import { getFullnodeUrl, SuiClient } from "@mysten/sui/client";
import { Transaction } from "@mysten/sui/transactions";
import {
  type AppListing,
  type ContractConfig,
  DEFAULT_NETWORK,
  LISTING_STATUS,
  type CreateTaskInput,
  type PublishAppInput,
  type Task,
  TASK_STATUS
} from "@sui-dock/shared-types";

export interface CreateClientOptions {
  network?: "testnet" | "mainnet" | "devnet";
  config: ContractConfig;
}

export interface WalletTxContext {
  signAndExecuteTransaction: (args: { transaction: Transaction }) => Promise<unknown>;
  address: string;
}

export function createSuiDockClient(options: CreateClientOptions) {
  const network = options.network ?? DEFAULT_NETWORK;
  const client = new SuiClient({ url: getFullnodeUrl(network) });
  const cfg = options.config;

  const target = (moduleName: string, fn: string) => `${cfg.packageId}::${moduleName}::${fn}`;

  return {
    network,
    rpc: client,

    async getConfig() {
      return client.getObject({
        id: cfg.configObjectId,
        options: { showContent: true }
      });
    },

    async getTasks(): Promise<Task[]> {
      const res = await client.queryEvents({
        query: { MoveEventType: `${cfg.packageId}::task_board::TaskCreated` },
        limit: 100,
        order: "descending"
      });
      return res.data.map((item) => {
        const parsed = item.parsedJson as Record<string, string | undefined>;
        return {
          id: parsed.task_id ?? item.id.txDigest,
          creator: (parsed.creator ?? "0x0") as `0x${string}`,
          title: parsed.title ?? "",
          description: parsed.description ?? "",
          rewardMist: parsed.reward_mist ?? "0",
          deadlineTs: parsed.deadline_ts,
          status: TASK_STATUS.OPEN,
          createdAtTs: parsed.created_at_ts ?? "0"
        };
      });
    },

    async getTask(taskId: string): Promise<Task | null> {
      const object = await client.getObject({
        id: taskId,
        options: { showContent: true }
      });
      const fields = extractMoveFields(object);
      if (!fields) return null;
      return {
        id: taskId,
        creator: (fields.creator as string) as `0x${string}`,
        claimer: (extractOptionalAddress(fields.claimer) ?? undefined) as `0x${string} | undefined`,
        title: String(fields.title ?? ""),
        description: String(fields.description ?? ""),
        rewardMist: String(fields.reward_mist ?? "0"),
        deadlineTs: String(fields.deadline_ts ?? "0"),
        status: mapTaskStatus(Number(fields.status ?? 0)),
        createdAtTs: String(fields.created_at_ts ?? "0")
      };
    },

    async getListings(): Promise<AppListing[]> {
      const res = await client.queryEvents({
        query: { MoveEventType: `${cfg.packageId}::app_market::AppPublished` },
        limit: 100,
        order: "descending"
      });
      return res.data.map((item) => {
        const parsed = item.parsedJson as Record<string, string | undefined>;
        return {
          id: parsed.app_id ?? item.id.txDigest,
          owner: (parsed.owner ?? "0x0") as `0x${string}`,
          name: parsed.name ?? "",
          description: parsed.description ?? "",
          iconUrl: parsed.icon_url ?? "",
          launchUrl: parsed.launch_url ?? "",
          category: parsed.category ?? "General",
          stakeMist: parsed.stake_mist ?? "0",
          status: LISTING_STATUS.ACTIVE,
          createdAtTs: parsed.created_at_ts ?? "0"
        };
      });
    },

    async getListing(listingId: string): Promise<AppListing | null> {
      const object = await client.getObject({
        id: listingId,
        options: { showContent: true }
      });
      const fields = extractMoveFields(object);
      if (!fields) return null;
      return {
        id: listingId,
        owner: (fields.owner as string) as `0x${string}`,
        name: String(fields.name ?? ""),
        description: String(fields.description ?? ""),
        iconUrl: String(fields.icon_url ?? ""),
        launchUrl: String(fields.launch_url ?? ""),
        category: String(fields.category ?? "General"),
        stakeMist: String(fields.stake_mist ?? "0"),
        status: Number(fields.status ?? 0) === 0 ? LISTING_STATUS.ACTIVE : LISTING_STATUS.DELISTED,
        createdAtTs: String(fields.created_at_ts ?? "0")
      };
    },

    async createTask(wallet: WalletTxContext, input: CreateTaskInput) {
      const tx = new Transaction();
      const [rewardCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(input.rewardMist)]);
      tx.moveCall({
        target: target("task_board", "create_task"),
        arguments: [
          tx.pure.string(input.title),
          tx.pure.string(input.description),
          tx.pure.option("u64", input.deadlineTs ? Number(input.deadlineTs) : null),
          rewardCoin
        ]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async claimTask(wallet: WalletTxContext, taskId: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("task_board", "claim_task"),
        arguments: [tx.object(taskId)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async markTaskCompleted(wallet: WalletTxContext, taskId: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("task_board", "mark_task_completed"),
        arguments: [tx.object(taskId)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async confirmTaskAndRelease(wallet: WalletTxContext, taskId: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("task_board", "confirm_task_and_release"),
        arguments: [tx.object(taskId)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async publishApp(wallet: WalletTxContext, input: PublishAppInput) {
      validateLaunchUrl(input.launchUrl);
      const stake = await readStakeRequirement(client, cfg.configObjectId);

      const tx = new Transaction();
      const [stakeCoin] = tx.splitCoins(tx.gas, [tx.pure.u64(stake)]);
      tx.moveCall({
        target: target("app_market", "publish_app"),
        arguments: [
          tx.object(cfg.configObjectId),
          tx.pure.string(input.name),
          tx.pure.string(input.description),
          tx.pure.string(input.iconUrl),
          tx.pure.string(input.launchUrl),
          tx.pure.string(input.category),
          stakeCoin
        ]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async delistApp(wallet: WalletTxContext, listingId: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("app_market", "delist_app"),
        arguments: [tx.object(listingId)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async withdrawStake(wallet: WalletTxContext, listingId: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("app_market", "withdraw_stake"),
        arguments: [tx.object(listingId), tx.object(cfg.blacklistObjectId)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async adminSetStakeAmount(wallet: WalletTxContext, adminCapId: string, amountMist: string) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("config", "set_listing_stake_amount"),
        arguments: [tx.object(adminCapId), tx.object(cfg.configObjectId), tx.pure.u64(amountMist)]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    },

    async adminSetBlacklist(wallet: WalletTxContext, adminCapId: string, address: string, blocked: boolean) {
      const tx = new Transaction();
      tx.moveCall({
        target: target("blacklist", "set_blacklist"),
        arguments: [
          tx.object(adminCapId),
          tx.object(cfg.blacklistObjectId),
          tx.pure.address(address),
          tx.pure.bool(blocked)
        ]
      });
      return wallet.signAndExecuteTransaction({ transaction: tx });
    }
  };
}

function validateLaunchUrl(url: string) {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") {
    throw new Error("launchUrl must use https://");
  }
}

async function readStakeRequirement(client: SuiClient, configObjectId: string): Promise<string> {
  const object = await client.getObject({
    id: configObjectId,
    options: { showContent: true }
  });
  const fields = extractMoveFields(object);
  return String(fields?.listing_stake_amount ?? "0");
}

function extractMoveFields(objectResponse: unknown): Record<string, unknown> | null {
  const maybe = objectResponse as {
    data?: {
      content?: {
        fields?: Record<string, unknown>;
      };
    };
  };
  return maybe.data?.content?.fields ?? null;
}

function extractOptionalAddress(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const inner = value as { vec?: string[] };
  return inner.vec?.[0] ?? null;
}

function mapTaskStatus(status: number) {
  switch (status) {
    case 0:
      return TASK_STATUS.OPEN;
    case 1:
      return TASK_STATUS.CLAIMED;
    case 2:
      return TASK_STATUS.COMPLETED;
    case 3:
      return TASK_STATUS.RELEASED;
    case 4:
      return TASK_STATUS.CANCELLED;
    default:
      return TASK_STATUS.OPEN;
  }
}
