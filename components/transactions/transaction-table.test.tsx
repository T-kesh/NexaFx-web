import { render, screen } from "@testing-library/react";
import { TransactionTable } from "./transaction-table";
import { Transaction } from "@/lib/api/transactions";

const mockTransactions: Transaction[] = [
  {
    id: "tx-1",
    type: "Deposit",
    currency: "USD",
    amount: 1000,
    amountString: "+ 1,000 USD",
    date: "01/01/2024",
    status: "Success",
    reference: "ref-1",
  },
  {
    id: "tx-2",
    type: "Withdraw",
    currency: "NGN",
    amount: 50000,
    amountString: "- 50,000 NGN",
    date: "02/01/2024",
    status: "Failed",
    reference: "ref-2",
  },
  {
    id: "tx-3",
    type: "Convert",
    currency: "USD",
    toCurrency: "NGN",
    amount: 500,
    amountString: "- 500 USD",
    date: "03/01/2024",
    status: "Success",
    reference: "ref-3",
    toAmount: 750000,
  },
];

describe("TransactionTable", () => {
  it("renders empty table when list is empty", () => {
    render(<TransactionTable transactions={[]} onSelectTransaction={() => {}} />);
    expect(screen.queryByText("No transactions yet")).not.toBeInTheDocument();
    const table = document.querySelector("table");
    expect(table).toBeInTheDocument();
  });

  it("renders type badge (Deposit / Withdraw / Convert) correctly", () => {
    render(<TransactionTable transactions={mockTransactions} onSelectTransaction={() => {}} />);
    
    expect(screen.getByText("Deposit")).toBeInTheDocument();
    expect(screen.getByText("Withdraw")).toBeInTheDocument();
    expect(screen.getByText("Convert")).toBeInTheDocument();
  });

  describe("Status badge colors", () => {
    it("renders Success status with correct color class", () => {
      render(<TransactionTable transactions={[mockTransactions[0]]} onSelectTransaction={() => {}} />);
      
      const successBadge = screen.getByText("Success");
      expect(successBadge).toBeInTheDocument();
      expect(successBadge.closest("span")).toHaveClass("text-green-600");
    });

    it("renders Failed status with correct color class", () => {
      render(<TransactionTable transactions={[mockTransactions[1]]} onSelectTransaction={() => {}} />);
      
      const failedBadge = screen.getByText("Failed");
      expect(failedBadge).toBeInTheDocument();
      expect(failedBadge.closest("span")).toHaveClass("text-red-600");
    });

    it("renders Pending status with correct color class", () => {
      const pendingTx: Transaction = {
        ...mockTransactions[0],
        id: "tx-4",
        status: "Pending",
      };
      render(<TransactionTable transactions={[pendingTx]} onSelectTransaction={() => {}} />);
      
      const pendingBadge = screen.getByText("Pending");
      expect(pendingBadge).toBeInTheDocument();
      expect(pendingBadge.closest("span")).toHaveClass("text-yellow-600");
    });
  });

  describe("Secondary currency column", () => {
    it("shows toAmount + ' ' + toCurrency ONLY for Convert rows", () => {
      render(<TransactionTable transactions={[mockTransactions[2]]} onSelectTransaction={() => {}} />);
      
      expect(screen.getByText("750,000 NGN")).toBeInTheDocument();
    });

    it("does NOT render any secondary currency column for Deposit rows", () => {
      render(<TransactionTable transactions={[mockTransactions[0]]} onSelectTransaction={() => {}} />);
      
      const depositRow = screen.getByText("Deposit").closest("tr");
      const amountCell = depositRow?.querySelector("td:last-child");
      const secondaryDiv = amountCell?.querySelector("div.text-xs");
      
      expect(secondaryDiv).not.toBeInTheDocument();
    });

    it("does NOT render any secondary currency column for Withdraw rows", () => {
      render(<TransactionTable transactions={[mockTransactions[1]]} onSelectTransaction={() => {}} />);
      
      const withdrawRow = screen.getByText("Withdraw").closest("tr");
      const amountCell = withdrawRow?.querySelector("td:last-child");
      const secondaryDiv = amountCell?.querySelector("div.text-xs");
      
      expect(secondaryDiv).not.toBeInTheDocument();
    });
  });

  it("never renders '80 USD' hardcoded string", () => {
    render(<TransactionTable transactions={mockTransactions} onSelectTransaction={() => {}} />);
    
    expect(document.body.textContent).not.toContain("80 USD");
  });
});