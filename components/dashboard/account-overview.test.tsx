import { render, screen, waitFor } from "@testing-library/react";
import { AccountOverview, formatCurrency } from "./account-overview";
import { server } from "@/__tests__/msw-server";
import { http, HttpResponse } from "msw";

const renderWithDefaultProps = (props = {}) => {
  render(<AccountOverview openDeposit={false} {...props} />);
};

describe("AccountOverview", () => {
  describe("Skeleton loading", () => {
    it("shows skeleton while GET /users/wallet/balances is in flight", async () => {
      renderWithDefaultProps();
      
      expect(document.querySelector(".animate-pulse")).toBeInTheDocument();
    });

    it("renders real balance amounts from API response", async () => {
      renderWithDefaultProps();
      
      await waitFor(() => {
        expect(screen.queryByText("Total balance")).toBeInTheDocument();
      });
      
      expect(screen.getByText("NGN")).toBeInTheDocument();
      expect(screen.getByText("USD")).toBeInTheDocument();
    });
  });

  describe("Error state", () => {
    it("shows error state when API returns 500", async () => {
      server.use(
        http.get("*/users/wallet/balances", () => {
          return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 });
        }),
        http.get("*/users/profile", () => {
          return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 });
        })
      );

      renderWithDefaultProps();

      await waitFor(() => {
        expect(screen.getByText(/Failed to load account data/)).toBeInTheDocument();
      });
    });
  });

  describe("No hardcoded values", () => {
    it("never renders a hardcoded balance value (assert no '325,980' in the DOM)", async () => {
      renderWithDefaultProps();
      
      await waitFor(() => {
        expect(screen.queryByText("Total balance")).toBeInTheDocument();
      });

      expect(document.body.textContent).not.toContain("325,980");
    });
  });

  describe("formatCurrency", () => {
    // Tested directly as a pure function — locale grouping/decimal separators
    // can vary by ICU version, so assert on the currency symbol + the digits.
    const digitsOf = (s: string) => s.replace(/\D/g, "");

    it("correctly formats NGN amounts", () => {
      const result = formatCurrency("15000000", "NGN");
      expect(result).toContain("₦");
      expect(digitsOf(result)).toContain("15000000");
    });

    it("correctly formats USD amounts", () => {
      const result = formatCurrency("2500.50", "USD");
      expect(result).toContain("$");
      expect(digitsOf(result)).toContain("250050");
    });

    it("correctly formats EUR amounts", () => {
      const result = formatCurrency("2000", "EUR");
      expect(result).toContain("€");
      expect(digitsOf(result)).toContain("2000");
    });

    it("returns an empty string for empty input", () => {
      expect(formatCurrency("", "USD")).toBe("");
      expect(formatCurrency(undefined, "USD")).toBe("");
    });
  });
});