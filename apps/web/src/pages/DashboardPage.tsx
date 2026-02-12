import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { suiDockClient } from "../lib/suiDockClient";

export function DashboardPage() {
  const [taskCount, setTaskCount] = useState(0);
  const [listingCount, setListingCount] = useState(0);

  useEffect(() => {
    void (async () => {
      const [tasks, listings] = await Promise.all([suiDockClient.getTasks(), suiDockClient.getListings()]);
      setTaskCount(tasks.length);
      setListingCount(listings.length);
    })();
  }, []);

  return (
    <section className="grid two">
      <article className="card">
        <h2>On-chain Tasks</h2>
        <p>Current tasks: {taskCount}</p>
        <Link to="/tasks" className="button">
          Open Tasks
        </Link>
      </article>
      <article className="card">
        <h2>App Marketplace</h2>
        <p>Current apps: {listingCount}</p>
        <Link to="/market" className="button">
          Open Market
        </Link>
      </article>
    </section>
  );
}
