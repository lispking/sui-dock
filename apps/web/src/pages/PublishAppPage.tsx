import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWalletTx } from "../hooks/useWalletTx";
import { suiDockClient } from "../lib/suiDockClient";

export function PublishAppPage() {
  const navigate = useNavigate();
  const wallet = useWalletTx();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [iconUrl, setIconUrl] = useState("https://placehold.co/128x128/png");
  const [launchUrl, setLaunchUrl] = useState("https://example.com");
  const [category, setCategory] = useState("tools");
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
      await suiDockClient.publishApp(wallet as never, {
        name,
        description,
        iconUrl,
        launchUrl,
        category
      });
      navigate("/market");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Publish failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <div className="row between">
        <h2>Publish App</h2>
        <Link to="/market">Back</Link>
      </div>
      <form className="stack" onSubmit={handleSubmit}>
        <label>
          App Name
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Description
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>
          Icon URL
          <input required value={iconUrl} onChange={(e) => setIconUrl(e.target.value)} />
        </label>
        <label>
          Launch URL (must use https://)
          <input required value={launchUrl} onChange={(e) => setLaunchUrl(e.target.value)} />
        </label>
        <label>
          Category
          <input required value={category} onChange={(e) => setCategory(e.target.value)} />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit & Stake"}
        </button>
      </form>
    </section>
  );
}
