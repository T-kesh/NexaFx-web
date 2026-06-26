import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { ConvertForm } from "./convert-form";
import { server } from "@/__tests__/msw-server";
import { http, HttpResponse } from "msw";

describe("ConvertForm", () => {
  beforeEach(() => {
    server.use(
      http.get("*/users/wallet/balances", () => {
        return HttpResponse.json([
          { currency: "USD", balance: "1000" },
          { currency: "NGN", balance: "1500000" },
        ]);
      }),
      http.get("*/api/exchange-rates", () => {
        return HttpResponse.json({ rate: 1500 });
      })
    );
  });

  describe("Submit button state", () => {
    it("submit button is disabled when amount is 0", async () => {
      render(<ConvertForm />);
      
      await waitFor(() => {
        const submitButton = screen.getByRole("button", { name: /Convert Now/i });
        expect(submitButton).toBeDisabled();
      });
    });

    it("submit button is disabled when exchange rate endpoint returns 500", async () => {
      server.use(
        http.get("*/api/exchange-rates", () => {
          return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 });
        })
      );

      render(<ConvertForm />);
      
      await waitFor(() => {
        expect(screen.getByText("Rates unavailable")).toBeInTheDocument();
      });

      const submitButton = screen.getByRole("button", { name: /Convert Now/i });
      expect(submitButton).toBeDisabled();
    });

    it("submit button is enabled when amount > 0 and rate is available", async () => {
      render(<ConvertForm />);
      
      const amountInput = await screen.findByPlaceholderText("0.00");
      fireEvent.change(amountInput, { target: { value: "100" } });

      await waitFor(() => {
        const submitButton = screen.getByRole("button", { name: /Convert Now/i });
        expect(submitButton).not.toBeDisabled();
      });
    });
  });

  describe("Rate unavailable state", () => {
    it("shows 'Rates unavailable' when exchange rate API returns 500", async () => {
      server.use(
        http.get("*/api/exchange-rates", () => {
          return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 });
        })
      );

      render(<ConvertForm />);
      
      await waitFor(() => {
        expect(screen.getByText("Rates unavailable")).toBeInTheDocument();
      });
    });
  });

  describe("Swap submission", () => {
    it("calls POST /transactions/swap with correct DTO on submit", async () => {
      let requestBody: Record<string, unknown> | null = null;
      
      server.use(
        http.post("*/transactions/swap", async ({ request }) => {
          requestBody = await request.json() as Record<string, unknown>;
          return HttpResponse.json({
            transactionId: "tx-swap-1",
            status: "success",
            toAmount: 1000,
            exchangeRate: 1500,
          });
        })
      );

      render(<ConvertForm />);
      
      const amountInput = await screen.findByPlaceholderText("0.00");
      fireEvent.change(amountInput, { target: { value: "100" } });

      await waitFor(() => {
        const submitButton = screen.getByRole("button", { name: /Convert Now/i });
        expect(submitButton).not.toBeDisabled();
      });

      const submitButton = screen.getByRole("button", { name: /Convert Now/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(requestBody).toEqual({
          fromCurrency: "USD",
          toCurrency: "NGN",
          amount: "100",
        });
      });
    });

    it("shows success state after successful swap", async () => {
      server.use(
        http.post("*/transactions/swap", () => {
          return HttpResponse.json({
            transactionId: "tx-swap-1",
            status: "success",
            toAmount: 1000,
            exchangeRate: 1500,
          });
        })
      );

      render(<ConvertForm />);
      
      const amountInput = await screen.findByPlaceholderText("0.00");
      fireEvent.change(amountInput, { target: { value: "100" } });

      await waitFor(() => {
        const submitButton = screen.getByRole("button", { name: /Convert Now/i });
        expect(submitButton).not.toBeDisabled();
      });

      const submitButton = screen.getByRole("button", { name: /Convert Now/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(amountInput).toHaveValue("");
      });
    });
  });
});