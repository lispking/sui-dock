import { useSignAndExecuteTransaction, useCurrentAccount } from "@mysten/dapp-kit";
import type { Transaction } from "@mysten/sui/transactions";

interface WalletTxResult {
  address: string | null;
  signAndExecuteTransaction: ((args: { transaction: Transaction }) => Promise<unknown>) | null;
}

export function useWalletTx(): WalletTxResult {
  const account = useCurrentAccount();
  const signer = useSignAndExecuteTransaction();

  if (!account?.address) {
    return {
      address: null,
      signAndExecuteTransaction: null
    };
  }

  return {
    address: account.address,
    signAndExecuteTransaction: async ({ transaction }: { transaction: Transaction }) => {
      return signer.mutateAsync({ transaction: transaction as never });
    }
  };
}
