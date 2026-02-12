import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { SuiClientProvider, WalletProvider, createNetworkConfig, lightTheme, type ThemeVars } from "@mysten/dapp-kit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getFullnodeUrl } from "@mysten/sui/client";
import App from "./App";
import "@mysten/dapp-kit/dist/index.css";
import "./styles/global.css";

const { networkConfig } = createNetworkConfig({
  testnet: { url: getFullnodeUrl("testnet") }
});

const queryClient = new QueryClient();
const walletTheme: ThemeVars = {
  ...lightTheme,
  backgroundColors: {
    ...lightTheme.backgroundColors,
    primaryButton: "#0f8f62",
    primaryButtonHover: "#0b6f4d",
    outlineButtonHover: "#ecf8f3",
    walletItemSelected: "#e8f7f0",
    modalPrimary: "#ffffff",
    modalSecondary: "#f3f8f5",
    iconButton: "#eef7f3",
    iconButtonHover: "#ddf1e8",
    dropdownMenu: "#ffffff",
    dropdownMenuSeparator: "#e4efe9"
  },
  borderColors: {
    ...lightTheme.borderColors,
    outlineButton: "#b8ddcd"
  },
  colors: {
    ...lightTheme.colors,
    primaryButton: "#ffffff",
    outlineButton: "#0d6b4a",
    body: "#102016",
    bodyMuted: "#486255",
    iconButton: "#1a4a35"
  },
  radii: {
    ...lightTheme.radii,
    medium: "12px",
    large: "14px",
    xlarge: "18px"
  },
  shadows: {
    ...lightTheme.shadows,
    primaryButton: "0 8px 20px rgba(14, 126, 86, 0.28)",
    walletItemSelected: "0 0 0 2px rgba(13, 127, 87, 0.20)"
  },
  typography: {
    ...lightTheme.typography,
    fontFamily: "\"IBM Plex Sans\", sans-serif"
  }
};

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="testnet">
        <WalletProvider autoConnect theme={walletTheme}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
