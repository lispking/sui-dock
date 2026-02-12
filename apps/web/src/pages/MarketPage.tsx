import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { mistToSui, type AppListing } from "@sui-dock/shared-types";
import { suiDockClient } from "../lib/suiDockClient";
import { useWalletTx } from "../hooks/useWalletTx";

export function MarketPage() {
  const wallet = useWalletTx();
  const [listings, setListings] = useState<AppListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    try {
      setListings(await suiDockClient.getListings());
    } finally {
      setLoading(false);
    }
  }

  async function delist(id: string) {
    if (!wallet.signAndExecuteTransaction) {
      setError("Please connect your wallet first.");
      return;
    }
    setError(null);
    try {
      await suiDockClient.delistApp(wallet as never, id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delist failed.");
    }
  }

  async function withdraw(id: string) {
    if (!wallet.signAndExecuteTransaction) {
      setError("Please connect your wallet first.");
      return;
    }
    setError(null);
    try {
      await suiDockClient.withdrawStake(wallet as never, id);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Withdraw failed.");
    }
  }

  return (
    <section className="stack">
      <div className="row between">
        <h2>App Marketplace</h2>
        <Link to="/market/publish" className="button">
          Publish App
        </Link>
      </div>
      {loading ? <p>Loading...</p> : null}
      {!loading && listings.length === 0 ? <p>No apps listed yet.</p> : null}
      <div className="grid">
        {listings.map((listing) => (
          <article className="card" key={listing.id}>
            <img className="app-icon" src={listing.iconUrl} alt={listing.name} />
            <h3>{listing.name}</h3>
            <p>{listing.description}</p>
            <p>Category: {listing.category}</p>
            <p>Stake: {mistToSui(listing.stakeMist)} SUI</p>
            <p>Status: {listing.status}</p>
            <div className="row">
              <a className="button" href={listing.launchUrl} target="_blank" rel="noreferrer">
                Launch App
              </a>
              <button className="button secondary" onClick={() => delist(listing.id)}>
                Delist
              </button>
              <button className="button secondary" onClick={() => withdraw(listing.id)}>
                Withdraw
              </button>
            </div>
          </article>
        ))}
      </div>
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
