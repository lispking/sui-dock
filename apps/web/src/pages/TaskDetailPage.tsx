import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { mistToSui, TASK_STATUS, type Task } from "@sui-dock/shared-types";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { useWalletTx } from "../hooks/useWalletTx";
import { suiDockClient } from "../lib/suiDockClient";

export function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const wallet = useWalletTx();
  const account = useCurrentAccount();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  const isCreator = useMemo(() => {
    if (!task || !account?.address) return false;
    return task.creator.toLowerCase() === account.address.toLowerCase();
  }, [task, account?.address]);

  const isClaimer = useMemo(() => {
    if (!task?.claimer || !account?.address) return false;
    return task.claimer.toLowerCase() === account.address.toLowerCase();
  }, [task?.claimer, account?.address]);

  async function refresh() {
    setLoading(true);
    try {
      setTask(await suiDockClient.getTask(taskId));
    } finally {
      setLoading(false);
    }
  }

  async function runAction(action: () => Promise<unknown>) {
    if (!wallet.signAndExecuteTransaction) {
      setError("Please connect your wallet first.");
      return;
    }
    setActing(true);
    setError(null);
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction failed.");
    } finally {
      setActing(false);
    }
  }

  return (
    <section className="card">
      <div className="row between">
        <h2>Task Details</h2>
        <Link to="/tasks">Back to List</Link>
      </div>
      {loading ? <p>Loading...</p> : null}
      {!loading && !task ? <p>Task not found.</p> : null}
      {task ? (
        <div className="stack">
          <p>Title: {task.title}</p>
          <p>Description: {task.description}</p>
          <p>Reward: {mistToSui(task.rewardMist)} SUI</p>
          <p>Status: {task.status}</p>
          <p>Creator: {task.creator}</p>
          <p>Claimer: {task.claimer ?? "Unclaimed"}</p>

          <div className="row">
            {task.status === TASK_STATUS.OPEN ? (
              <button
                className="button"
                disabled={acting}
                onClick={() => runAction(() => suiDockClient.claimTask(wallet as never, task.id))}
              >
                Claim Task
              </button>
            ) : null}

            {task.status === TASK_STATUS.CLAIMED && isClaimer ? (
              <button
                className="button"
                disabled={acting}
                onClick={() => runAction(() => suiDockClient.markTaskCompleted(wallet as never, task.id))}
              >
                Mark Complete
              </button>
            ) : null}

            {task.status === TASK_STATUS.COMPLETED && isCreator ? (
              <button
                className="button"
                disabled={acting}
                onClick={() => runAction(() => suiDockClient.confirmTaskAndRelease(wallet as never, task.id))}
              >
                Confirm & Release Reward
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
