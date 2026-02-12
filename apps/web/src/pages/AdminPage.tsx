import { FormEvent, useMemo, useState } from "react";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { suiToMist } from "@sui-dock/shared-types";
import { ADMIN_ADDRESS } from "../config/contracts";
import { useWalletTx } from "../hooks/useWalletTx";
import { suiDockClient } from "../lib/suiDockClient";

export function AdminPage() {
  const account = useCurrentAccount();
  const wallet = useWalletTx();

  const [adminCapId, setAdminCapId] = useState("");
  const [stakeSui, setStakeSui] = useState("10");
  const [targetAddress, setTargetAddress] = useState("");
  const [blocked, setBlocked] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    if (!account?.address) return false;
    return account.address.toLowerCase() === ADMIN_ADDRESS;
  }, [account?.address]);

  async function setStake(event: FormEvent) {
    event.preventDefault();
    if (!wallet.signAndExecuteTransaction) return;

    setMessage(null);
    setError(null);
    try {
      await suiDockClient.adminSetStakeAmount(wallet as never, adminCapId, suiToMist(stakeSui));
      setMessage("Stake amount updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function setBlacklist(event: FormEvent) {
    event.preventDefault();
    if (!wallet.signAndExecuteTransaction) return;

    setMessage(null);
    setError(null);
    try {
      await suiDockClient.adminSetBlacklist(wallet as never, adminCapId, targetAddress, blocked);
      setMessage("Blacklist status updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  if (!isAdmin) {
    return (
      <section className="card">
        <h2>Admin</h2>
        <p>The current wallet is not the admin address.</p>
      </section>
    );
  }

  return (
    <section className="stack">
      <article className="card">
        <h2>Admin Settings</h2>
        <form className="stack" onSubmit={setStake}>
          <label>
            AdminCap Object ID
            <input value={adminCapId} onChange={(e) => setAdminCapId(e.target.value)} required />
          </label>
          <label>
            Listing Stake (SUI)
            <input value={stakeSui} onChange={(e) => setStakeSui(e.target.value)} required />
          </label>
          <button className="button" type="submit">
            Update Stake Amount
          </button>
        </form>
      </article>

      <article className="card">
        <h2>Blacklist Management</h2>
        <form className="stack" onSubmit={setBlacklist}>
          <label>
            Address
            <input value={targetAddress} onChange={(e) => setTargetAddress(e.target.value)} required />
          </label>
          <label>
            Blocked
            <select value={blocked ? "true" : "false"} onChange={(e) => setBlocked(e.target.value === "true")}>
              <option value="true">true</option>
              <option value="false">false</option>
            </select>
          </label>
          <button className="button" type="submit">
            Update Blacklist
          </button>
        </form>
      </article>

      {message ? <p>{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
