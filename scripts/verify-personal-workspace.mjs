import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [
  cliMigration,
  architectureMigration,
  service,
  page,
  route,
  shell,
  notificationHook,
  notificationCenter,
] = await Promise.all([
  readFile("supabase/migrations/20261206070000_personal_workspace_items.sql", "utf8"),
  readFile("12 — DATABASE PLATFORM/supabase/migrations/20261206070000_personal_workspace_items.sql", "utf8"),
  readFile("src/services/personalWorkspace/personalItemsService.ts", "utf8"),
  readFile("src/components/workpulse/PersonalWorkspacePage.tsx", "utf8"),
  readFile("src/routes/app.workpulse.$subpage.tsx", "utf8"),
  readFile("src/components/brahma/app-shell.tsx", "utf8"),
  readFile("src/hooks/useNotifications.ts", "utf8"),
  readFile("src/components/ui/NotificationCenter.tsx", "utf8"),
]);

assert.equal(cliMigration, architectureMigration, "Supabase CLI migration and architecture migration copies must match");
for (const required of [
  "CREATE TABLE IF NOT EXISTS public.personal_items",
  "owner_id UUID NOT NULL DEFAULT auth.uid()",
  "ALTER TABLE public.personal_items ENABLE ROW LEVEL SECURITY",
  "personal_items_select_own",
  "personal_items_insert_own",
  "personal_items_update_own",
  "personal_items_delete_own",
  "CREATE INDEX IF NOT EXISTS idx_personal_items_due_reminders",
]) {
  assert.ok(cliMigration.includes(required), `personal workspace migration must include: ${required}`);
}
assert.ok(cliMigration.includes("personal_items_update_own"), "personal item updates must be owner-scoped");
assert.ok(cliMigration.includes("Users can update own notifications"), "notification read-state updates must have an RLS policy");
assert.ok(cliMigration.includes("CREATE TABLE IF NOT EXISTS public.notifications"), "the Supabase CLI migration must not assume notification table bootstrap from an external folder");
assert.ok(cliMigration.includes("ALTER TABLE public.notifications ALTER COLUMN user_id SET DEFAULT auth.uid()"), "existing notification tables must default reminder ownership to the authenticated user");

assert.ok(service.includes('.from("personal_items")'), "personal item service must use the Supabase query builder");
assert.ok(service.includes(".is(\"reminder_notified_at\", null)"), "reminder claims must be atomic and one-time");
assert.ok(service.includes(".eq(\"id\", id)"), "personal item updates/deletes must be scoped to the item id");
assert.ok(!service.includes("service_role"), "client service must never use the service-role key");
assert.ok(page.includes("isDemoMode"), "the page must distinguish Demo Mode from live mode");
assert.ok(page.includes("Demo data remains in memory only"), "demo items must not be persisted");
assert.ok(page.includes("window.Notification.requestPermission()"), "notification permission must be requested explicitly");
assert.ok(page.includes("document.visibilityState !== \"visible\""), "reminders must not run while the page is hidden");
assert.ok(page.includes("background delivery is not enabled yet"), "the UI must not claim background delivery");
assert.ok(route.includes('subpage === "personal-tasks"'), "WorkPulse subpage routing must mount the personal workspace");
assert.ok(shell.includes('/app/workpulse/personal-tasks'), "the app navigation must link to the personal workspace");

assert.ok(notificationHook.includes("if (isDemoMode)"), "sample notifications must be used only in Demo Mode");
assert.ok(notificationHook.includes("setNotifications((data ?? []) as NotificationItem[])"), "live empty notification queries must remain empty");
assert.ok(!notificationHook.includes("setNotifications(DEFAULT_NOTIFICATIONS)"), "live notification errors must not fall back to sample data");
assert.ok(notificationHook.includes("setError(errorMessage(fetchError))"), "live notification query failures must be visible");
assert.ok(notificationCenter.includes("Notifications unavailable:"), "notification UI must display live query errors");

assert.ok(service.includes('.from("notifications")'), "reminders must persist in the authenticated in-app notification feed");
assert.ok(page.includes("personalItemsService.createReminderNotification(item.title)"), "live reminders must create durable in-app notification rows");
assert.ok(!page.includes('notificationPermission !== "granted" ||'), "reminder processing must not depend on browser notification permission");
assert.ok(page.includes('notificationPermission === "granted"'), "browser pop-ups must remain optional");
assert.ok(page.includes("!item.reminder_notified_at &&\n    new Date(item.reminder_at).getTime() <= Date.now()"), "the due badge must exclude reminders already delivered");
assert.ok(notificationCenter.includes("if (nextOpen) void refetch();"), "the notification feed must refresh when opened");
assert.ok(notificationHook.includes("window.addEventListener(NOTIFICATIONS_UPDATED_EVENT"), "notification subscribers must refresh after reminder insertion");
assert.ok(page.includes("window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT))"), "new reminders must refresh the global notification badge");

console.log("Personal workspace and notification checks: 37 assertions passed.");
