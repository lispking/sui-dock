import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { suiToMist } from "@sui-dock/shared-types";
import { suiDockClient } from "../lib/suiDockClient";
import { useWalletTx } from "../hooks/useWalletTx";

export function NewTaskPage() {
  const navigate = useNavigate();
  const wallet = useWalletTx();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rewardSui, setRewardSui] = useState("0.1");
  const [deadlineTs, setDeadlineTs] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!wallet.signAndExecuteTransaction) {
      setError("Please connect your wallet first.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await suiDockClient.createTask(wallet as never, {
        title,
        description,
        rewardMist: suiToMist(rewardSui),
        deadlineTs: deadlineTs || undefined
      });
      navigate("/tasks");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submit failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="row between">
        <h2>Create Task</h2>
        <Link to="/tasks">Back</Link>
      </div>
      <form className="stack" onSubmit={handleSubmit}>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required />
        </label>
        <label>
          Reward (SUI)
          <input
            type="number"
            min="0.000000001"
            step="0.000000001"
            value={rewardSui}
            onChange={(e) => setRewardSui(e.target.value)}
            required
          />
        </label>
        <label>
          Deadline (optional Unix timestamp)
          <input value={deadlineTs} onChange={(e) => setDeadlineTs(e.target.value)} />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button disabled={submitting} className="button" type="submit">
          {submitting ? "Submitting..." : "Create Task with Escrow"}
        </button>
      </form>
    </section>
  );
}
