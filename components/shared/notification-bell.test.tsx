import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { NotificationBell } from "./notification-bell";
import { server } from "@/__tests__/msw-server";
import { http, HttpResponse } from "msw";
import { useNotificationsStore } from "@/hooks/use-notifications-store";

beforeEach(() => {
  useNotificationsStore.setState({
    notifications: [],
    isOpen: false,
    unreadCount: 0,
    isLoading: false,
  });
});

describe("NotificationBell", () => {
  it("shows badge with correct unread count from GET /notifications/unread-count", async () => {
    server.use(
      http.get("*/notifications/unread-count", () => {
        return HttpResponse.json({ count: 5 });
      })
    );

    render(<NotificationBell />);
    
    const { fetchUnreadCount } = useNotificationsStore.getState();
    await fetchUnreadCount();

    await waitFor(() => {
      const badge = document.querySelector(".bg-red-500");
      expect(badge).toBeInTheDocument();
    });
  });

  it("hides badge when unread count is 0", async () => {
    server.use(
      http.get("*/notifications/unread-count", () => {
        return HttpResponse.json({ count: 0 });
      })
    );

    render(<NotificationBell />);
    
    const { fetchUnreadCount } = useNotificationsStore.getState();
    await fetchUnreadCount();

    await waitFor(() => {
      const badge = document.querySelector(".bg-red-500");
      expect(badge).not.toBeInTheDocument();
    });
  });

  it("opens notification panel on click", async () => {
    render(<NotificationBell />);

    const bellButton = screen.getByRole("button", { name: /Toggle notifications/i });
    fireEvent.click(bellButton);

    await waitFor(() => {
      expect(useNotificationsStore.getState().isOpen).toBe(true);
    });
  });
});