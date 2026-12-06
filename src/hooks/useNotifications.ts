import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useDemoMode } from "@/contexts/DemoModeContext";

export const NOTIFICATIONS_UPDATED_EVENT = "vyron:notifications-updated";

export interface NotificationItem {
  id: string;
  title: string;
  content: string | null;
  is_read: boolean;
  created_at: string;
}

// These illustrative records are used only in Demo Mode. Live accounts never
// fall back to synthetic notifications when the database is empty or offline.
const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "demo-notif-1",
    title: "Release Gate Approved",
    content: "Demo example: a project passed its release gate checks.",
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: "demo-notif-2",
    title: "AST Scan Complete",
    content: "Demo example: a static analysis run completed.",
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
  },
  {
    id: "demo-notif-3",
    title: "GitHub Webhook Connected",
    content: "Demo example: a repository connector is linked.",
    is_read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
];

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }
  return "Notifications are temporarily unavailable.";
}

export function useNotifications() {
  const { isDemoMode } = useDemoMode();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (isDemoMode) {
      setNotifications(DEMO_NOTIFICATIONS);
      setLoading(false);
      return;
    }

    try {
      const { data, error: queryError } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);

      if (queryError) throw queryError;
      setNotifications((data ?? []) as NotificationItem[]);
    } catch (fetchError) {
      setNotifications([]);
      setError(errorMessage(fetchError));
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    void fetchNotifications();
    if (typeof window === "undefined") return;

    const handleNotificationsUpdated = () => {
      void fetchNotifications();
    };
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    const previous = notifications;
    setNotifications((current) => current.map((item) =>
      item.id === id ? { ...item, is_read: true } : item
    ));
    if (isDemoMode) return;

    const { error: updateError } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);

    if (updateError) {
      setNotifications(previous);
      setError(errorMessage(updateError));
    }
  };

  const markAllAsRead = async () => {
    const previous = notifications;
    setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
    if (isDemoMode) return;

    const { error: updateError } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);

    if (updateError) {
      setNotifications(previous);
      setError(errorMessage(updateError));
    }
  };

  const unreadCount = notifications.filter((item) => !item.is_read).length;

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications,
  };
}
