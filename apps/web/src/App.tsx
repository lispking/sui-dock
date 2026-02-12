import { Link, Navigate, Route, Routes } from "react-router-dom";
import { ConnectButton, useCurrentAccount, useSuiClientContext } from "@mysten/dapp-kit";
import { DashboardPage } from "./pages/DashboardPage";
import { TasksPage } from "./pages/TasksPage";
import { NewTaskPage } from "./pages/NewTaskPage";
import { TaskDetailPage } from "./pages/TaskDetailPage";
import { MarketPage } from "./pages/MarketPage";
import { PublishAppPage } from "./pages/PublishAppPage";
import { AdminPage } from "./pages/AdminPage";

export default function App() {
  const account = useCurrentAccount();
  const { network } = useSuiClientContext();
  const isMainnet = network === "mainnet";
  const networkLabel = network.toUpperCase();

  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand" aria-label="SuiDock Home">
          <img src="/logo-symbol.svg" alt="SuiDock logo" className="brand-logo" />
          <span className="brand-wordmark">SuiDock</span>
        </Link>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/tasks">Tasks</Link>
          <Link to="/market">Market</Link>
          <Link to="/admin">Admin</Link>
        </nav>
        <div className="wallet-slot">
          {!isMainnet ? (
            <div className="network-hint" title={`Current network: ${network}`}>
              <span className="network-badge">{networkLabel}</span>
            </div>
          ) : null}
          <ConnectButton className="wallet-connect-btn" connectText="Connect Wallet" />
        </div>
      </header>
      <main className="content">
        {!account ? (
          <section className="card">
            <h2>Connect your wallet first</h2>
            <p>This app supports wallet-only authentication and defaults to Sui Testnet.</p>
          </section>
        ) : (
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/new" element={<NewTaskPage />} />
            <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
            <Route path="/market" element={<MarketPage />} />
            <Route path="/market/publish" element={<PublishAppPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
    </div>
  );
}
