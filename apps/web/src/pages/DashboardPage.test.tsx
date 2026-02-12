import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DashboardPage } from "./DashboardPage";

vi.mock("../lib/suiDockClient", () => ({
  suiDockClient: {
    getTasks: vi.fn().mockResolvedValue([]),
    getListings: vi.fn().mockResolvedValue([])
  }
}));

describe("DashboardPage", () => {
  it("renders dashboard cards", () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    expect(screen.getByText("On-chain Tasks")).toBeInTheDocument();
    expect(screen.getByText("App Marketplace")).toBeInTheDocument();
  });
});
