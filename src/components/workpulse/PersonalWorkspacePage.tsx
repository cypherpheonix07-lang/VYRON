import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Archive,
  Bell,
  BellRing,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileText,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { NOTIFICATIONS_UPDATED_EVENT } from "@/hooks/useNotifications";
import {
  personalItemsService,
  type PersonalItem,
  type PersonalItemDraft,
  type PersonalItemPriority,
  type PersonalItemStatus,
  type PersonalItemType,
} from "@/services/personalWorkspace/personalItemsService";

type ItemFilter = "all" | "tasks" | "notes" | "open" | "completed" | "archived";

const FILTERS: Array<{ id: ItemFilter; label: string }> = [
  { id: "all", label: "All active" },
  { id: "tasks", label: "Tasks" },
  { id: "notes", label: "Notes" },
  { id: "open", label: "Open" },
  { id: "completed", label: "Completed" },
  { id: "archived", label: "Archived" },
];

interface FormState {
  itemType: PersonalItemType;
  title: string;
  body: string;
  priority: PersonalItemPriority;
  dueAt: string;
  reminderAt: string;
}

const EMPTY_FORM: FormState = {
  itemType: "task",
  title: "",
  body: "",
  priority: "normal",
  dueAt: "",
  reminderAt: "",
};

function toLocalDateTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function getLocalTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString([], {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PersonalWorkspacePage() {
  const { isDemoMode } = useDemoMode();
  const [items, setItems] = useState<PersonalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("default");
  const [checkingReminders, setCheckingReminders] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (isDemoMode) {
      // Demo data remains in memory only and is never written to Supabase.
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      const data = await personalItemsService.list();
      setItems(data);
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : "Unable to load your personal workspace.";
      setError(message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }
    setNotificationPermission(window.Notification.permission);
  }, []);

  const counts = useMemo(() => ({
    tasks: items.filter((item) => item.item_type === "task" && item.status !== "archived").length,
    openTasks: items.filter((item) => item.item_type === "task" && item.status === "open").length,
    notes: items.filter((item) => item.item_type === "note" && item.status !== "archived").length,
    open: items.filter((item) => item.status === "open").length,
    completed: items.filter((item) => item.status === "completed").length,
  }), [items]);

  const visibleItems = useMemo(() => {
    return items
      .filter((item) => {
        if (filter === "tasks") return item.item_type === "task" && item.status !== "archived";
        if (filter === "notes") return item.item_type === "note" && item.status !== "archived";
        if (filter === "open") return item.status === "open";
        if (filter === "completed") return item.status === "completed";
        if (filter === "archived") return item.status === "archived";
        return item.status !== "archived";
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "open" ? -1 : 1;
        const aDue = a.due_at ? new Date(a.due_at).getTime() : Number.MAX_SAFE_INTEGER;
        const bDue = b.due_at ? new Date(b.due_at).getTime() : Number.MAX_SAFE_INTEGER;
        return aDue - bDue || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [items, filter]);

  const openNewForm = (itemType: PersonalItemType = "task") => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, itemType });
    setFormOpen(true);
  };

  const openEditForm = (item: PersonalItem) => {
    setEditingId(item.id);
    setForm({
      itemType: item.item_type,
      title: item.title,
      body: item.body || "",
      priority: item.priority,
      dueAt: toLocalDateTime(item.due_at),
      reminderAt: toLocalDateTime(item.reminder_at),
    });
    setFormOpen(true);
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) {
      toast.error("Add a title before saving.");
      return;
    }

    const draft: PersonalItemDraft = {
      item_type: form.itemType,
      title,
      body: form.body.trim() || null,
      status: editingId ? items.find((item) => item.id === editingId)?.status ?? "open" : "open",
      priority: form.itemType === "task" ? form.priority : "normal",
      due_at: form.itemType === "task" ? toIso(form.dueAt) : null,
      reminder_at: form.itemType === "task" ? toIso(form.reminderAt) : null,
      timezone: getLocalTimezone(),
    };

    setSaving(true);
    try {
      if (isDemoMode) {
        const existing = editingId ? items.find((item) => item.id === editingId) : undefined;
        const now = new Date().toISOString();
        const next: PersonalItem = {
          id: existing?.id || `demo-${Date.now()}`,
          owner_id: "demo-session",
          item_type: draft.item_type,
          title: draft.title,
          body: draft.body,
          status: draft.status,
          priority: draft.priority,
          due_at: draft.due_at,
          reminder_at: draft.reminder_at,
          reminder_notified_at: null,
          completed_at: null,
          timezone: draft.timezone,
          created_at: existing?.created_at || now,
          updated_at: now,
        };
        setItems((previous) => existing
          ? previous.map((item) => item.id === existing.id ? next : item)
          : [next, ...previous]);
      } else if (editingId) {
        const updated = await personalItemsService.update(editingId, draft);
        setItems((previous) => previous.map((item) => item.id === editingId ? updated : item));
      } else {
        const created = await personalItemsService.create(draft);
        setItems((previous) => [created, ...previous]);
      }
      toast.success(editingId ? "Item updated." : form.itemType === "task" ? "Task created." : "Note saved.");
      resetForm();
    } catch (saveError) {
      toast.error(saveError instanceof Error ? saveError.message : "Could not save this item.");
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (item: PersonalItem, status: PersonalItemStatus) => {
    const now = new Date().toISOString();
    const draft: PersonalItemDraft = {
      item_type: item.item_type,
      title: item.title,
      body: item.body,
      status,
      priority: item.priority,
      due_at: item.due_at,
      reminder_at: item.reminder_at,
      timezone: item.timezone,
    };
    try {
      if (isDemoMode) {
        setItems((previous) => previous.map((current) => current.id === item.id
          ? { ...current, status, completed_at: status === "completed" ? now : null, updated_at: now }
          : current));
      } else {
        const updated = await personalItemsService.update(item.id, draft);
        setItems((previous) => previous.map((current) => current.id === item.id ? updated : current));
      }
      toast.success(status === "completed" ? "Task completed." : status === "archived" ? "Item archived." : "Item reopened.");
    } catch (statusError) {
      toast.error(statusError instanceof Error ? statusError.message : "Could not update this item.");
    }
  };

  const deleteItem = async (item: PersonalItem) => {
    const confirmed = typeof window !== "undefined" && window.confirm(`Delete "${item.title}" permanently?`);
    if (!confirmed) return;
    try {
      if (!isDemoMode) await personalItemsService.remove(item.id);
      setItems((previous) => previous.filter((current) => current.id !== item.id));
      toast.success("Item deleted.");
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : "Could not delete this item.");
    }
  };

  const enableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotificationPermission("unsupported");
      toast.error("This browser does not support web notifications.");
      return;
    }
    if (!window.isSecureContext) {
      toast.error("Browser reminders require a secure HTTPS connection.");
      return;
    }
    try {
      const permission = await window.Notification.requestPermission();
      setNotificationPermission(permission);
      if (permission === "granted") {
        toast.success("Optional browser pop-ups are enabled while this page is open.");
      } else {
        toast.info("Browser pop-ups are off. In-app reminders still work while this page is open.");
      }
    } catch {
      toast.error("Could not request browser notification permission.");
    }
  };

  const checkDueReminders = useCallback(async () => {
    // The in-app feed is the durable reminder channel. Browser notifications
    // are optional and must never decide whether a reminder is processed.
    if (typeof window === "undefined" || document.visibilityState !== "visible") return;

    const now = Date.now();
    const dueItems = items.filter((item) =>
      item.item_type === "task" &&
      item.status === "open" &&
      item.reminder_at &&
      !item.reminder_notified_at &&
      new Date(item.reminder_at).getTime() <= now
    );
    if (dueItems.length === 0 || checkingReminders) return;

    setCheckingReminders(true);
    try {
      for (const item of dueItems) {
        let claimed = false;
        try {
          claimed = isDemoMode
            ? true
            : await personalItemsService.claimReminder(item.id);
          if (!claimed) continue;

          if (!isDemoMode) {
            // RLS assigns the notification to auth.uid(); clients never choose
            // another user's notification owner.
            await personalItemsService.createReminderNotification(item.title);
            window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
          }

          const timestamp = new Date().toISOString();
          setItems((previous) => previous.map((current) => current.id === item.id
            ? { ...current, reminder_notified_at: timestamp }
            : current));
          toast.info(`Reminder: ${item.title}`);

          if (
            notificationPermission === "granted" &&
            "Notification" in window &&
            window.isSecureContext
          ) {
            try {
              new window.Notification("VYRON reminder", {
                body: item.title,
                tag: `vyron-personal-item-${item.id}`,
              });
            } catch {
              // The durable in-app notification already exists; a blocked
              // browser pop-up must not cause the reminder to be duplicated.
            }
          }
        } catch {
          // If persistence fails, release the atomic claim so the next visible
          // check can retry. Browser pop-up failures never reach this branch.
          if (claimed && !isDemoMode) {
            try {
              await personalItemsService.releaseReminderClaim(item.id);
            } catch {
              // Leave the claim in place rather than risking duplicate alerts.
            }
          }
        }
      }
    } finally {
      setCheckingReminders(false);
    }
  }, [checkingReminders, isDemoMode, items, notificationPermission]);

  useEffect(() => {
    void checkDueReminders();
    const timer = window.setInterval(() => void checkDueReminders(), 30_000);
    return () => window.clearInterval(timer);
  }, [checkDueReminders]);

  const dueCount = items.filter((item) =>
    item.item_type === "task" &&
    item.status === "open" &&
    item.reminder_at &&
    !item.reminder_notified_at &&
    new Date(item.reminder_at).getTime() <= Date.now()
  ).length;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[.28em] text-cyan-300">WorkPulse · Personal workspace</p>
            {isDemoMode && <Badge variant="outline" className="border-amber-400/30 text-amber-300">Demo only · Not synced</Badge>}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Tasks, notes & reminders</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Keep personal actions and working notes in one private space. Your live items are protected by your signed-in account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void loadItems()} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => void enableNotifications()}>
            <BellRing /> {notificationPermission === "granted" ? "Reminders enabled" : "Enable reminders"}
          </Button>
          <Button type="button" size="sm" onClick={() => openNewForm("task")}>
            <Plus /> New task
          </Button>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-4 py-3 text-sm text-rose-200">
          {error}
          <button type="button" className="ml-2 underline" onClick={() => void loadItems()}>Retry</button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-border/70 bg-card/60 shadow-none">
          <CardContent className="flex items-center justify-between p-4">
            <div><p className="text-xs text-muted-foreground">Open tasks</p><p className="mt-1 text-2xl font-semibold tabular-nums">{counts.openTasks}</p></div>
            <ClipboardList className="size-5 text-cyan-300" />
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/60 shadow-none">
          <CardContent className="flex items-center justify-between p-4">
            <div><p className="text-xs text-muted-foreground">Notes</p><p className="mt-1 text-2xl font-semibold tabular-nums">{counts.notes}</p></div>
            <FileText className="size-5 text-indigo-300" />
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/60 shadow-none">
          <CardContent className="flex items-center justify-between p-4">
            <div><p className="text-xs text-muted-foreground">Completed</p><p className="mt-1 text-2xl font-semibold tabular-nums">{counts.completed}</p></div>
            <CheckCircle2 className="size-5 text-emerald-300" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/40 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter personal items">
          {FILTERS.map((entry) => (
            <Button
              key={entry.id}
              type="button"
              size="sm"
              variant={filter === entry.id ? "secondary" : "ghost"}
              onClick={() => setFilter(entry.id)}
              className="h-8 text-xs"
            >
              {entry.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => openNewForm("note")}>
            <FileText /> New note
          </Button>
          {dueCount > 0 && <Badge variant="outline" className="border-amber-400/30 text-amber-300">{dueCount} reminder due</Badge>}
        </div>
      </div>

      {formOpen && (
        <Card className="border-cyan-300/25 bg-cyan-300/[.025] shadow-none">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">{editingId ? "Edit item" : form.itemType === "task" ? "Create a task" : "Create a note"}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Only your signed-in account can access live items.</p>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={resetForm} aria-label="Close editor"><X /></Button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              {!editingId && (
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant={form.itemType === "task" ? "secondary" : "outline"} onClick={() => setForm((previous) => ({ ...previous, itemType: "task" }))}>Task</Button>
                  <Button type="button" size="sm" variant={form.itemType === "note" ? "secondary" : "outline"} onClick={() => setForm((previous) => ({ ...previous, itemType: "note", dueAt: "", reminderAt: "" }))}>Note</Button>
                </div>
              )}
              <div className="grid gap-3 md:grid-cols-2">
                <label className="space-y-1.5 text-xs font-medium">
                  Title
                  <Input value={form.title} onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))} maxLength={180} required placeholder={form.itemType === "task" ? "e.g. Review VYRON mobile flow" : "e.g. Base44 migration ideas"} />
                </label>
                {form.itemType === "task" && (
                  <label className="space-y-1.5 text-xs font-medium">
                    Priority
                    <select value={form.priority} onChange={(event) => setForm((previous) => ({ ...previous, priority: event.target.value as PersonalItemPriority }))} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                    </select>
                  </label>
                )}
              </div>
              <label className="block space-y-1.5 text-xs font-medium">
                Details
                <Textarea value={form.body} onChange={(event) => setForm((previous) => ({ ...previous, body: event.target.value }))} rows={3} placeholder="Add context, links or next steps…" />
              </label>
              {form.itemType === "task" && (
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="space-y-1.5 text-xs font-medium">
                    Due date and time
                    <Input type="datetime-local" value={form.dueAt} onChange={(event) => setForm((previous) => ({ ...previous, dueAt: event.target.value }))} />
                  </label>
                  <label className="space-y-1.5 text-xs font-medium">
                    Reminder time
                    <Input type="datetime-local" value={form.reminderAt} onChange={(event) => setForm((previous) => ({ ...previous, reminderAt: event.target.value }))} />
                  </label>
                </div>
              )}
              {form.itemType === "task" && (
                <p className="text-[11px] text-muted-foreground">
                  Due reminders are saved to VYRON's in-app notification center while this page is open. Optional browser pop-ups require permission; background delivery is not enabled yet.
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
                <Button type="submit" size="sm" disabled={saving || !form.title.trim()}>
                  {saving ? <Loader2 className="animate-spin" /> : <Check />}
                  {editingId ? "Save changes" : form.itemType === "task" ? "Create task" : "Save note"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <section className="space-y-3" aria-live="polite">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">
            {FILTERS.find((entry) => entry.id === filter)?.label}
            <span className="ml-2 text-xs font-normal text-muted-foreground">({visibleItems.length})</span>
          </h2>
          {loading && <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Loading</span>}
        </div>
        {!loading && visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/70 px-5 py-12 text-center">
            <div className="mx-auto grid size-11 place-items-center rounded-xl bg-muted/50 text-muted-foreground">
              {filter === "notes" ? <FileText /> : <ClipboardList />}
            </div>
            <p className="mt-3 text-sm font-medium">Nothing here yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Create a task or note to start your personal workspace.</p>
            <div className="mt-4 flex justify-center gap-2">
              <Button size="sm" onClick={() => openNewForm("task")}><Plus /> New task</Button>
              <Button size="sm" variant="outline" onClick={() => openNewForm("note")}><FileText /> New note</Button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {visibleItems.map((item) => {
              const dueLabel = formatDate(item.due_at);
              const reminderLabel = formatDate(item.reminder_at);
              return (
                <Card key={item.id} className={item.status === "completed" ? "border-border/50 bg-card/25 shadow-none" : "border-border/70 bg-card/50 shadow-none"}>
                  <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                    <div className="pt-0.5">
                      {item.status === "completed" ? <CheckCircle2 className="size-5 text-emerald-300" /> : item.item_type === "task" ? <Circle className="size-5 text-cyan-300" /> : <FileText className="size-5 text-indigo-300" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className={item.status === "completed" ? "text-sm font-medium text-muted-foreground line-through" : "text-sm font-semibold text-foreground"}>{item.title}</h3>
                        <Badge variant="outline" className="text-[10px]">{item.item_type === "task" ? "Task" : "Note"}</Badge>
                        {item.item_type === "task" && <Badge variant="outline" className={item.priority === "high" ? "border-rose-400/30 text-rose-300" : item.priority === "low" ? "text-muted-foreground" : "border-cyan-300/20 text-cyan-200"}>{item.priority}</Badge>}
                        {item.status === "completed" && <Badge variant="outline" className="border-emerald-400/25 text-emerald-300">Completed</Badge>}
                        {item.status === "archived" && <Badge variant="outline">Archived</Badge>}
                      </div>
                      {item.body && <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-muted-foreground">{item.body}</p>}
                      {(dueLabel || reminderLabel) && (
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                          {dueLabel && <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" /> Due {dueLabel}</span>}
                          {reminderLabel && <span className="inline-flex items-center gap-1"><Bell className="size-3.5" /> Reminder {reminderLabel}</span>}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1 self-end sm:self-start">
                      {item.item_type === "task" && item.status !== "archived" && (
                        <Button type="button" size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => void changeStatus(item, item.status === "completed" ? "open" : "completed")}>
                          {item.status === "completed" ? "Reopen" : "Complete"}
                        </Button>
                      )}
                      <Button type="button" size="icon" variant="ghost" className="size-8" onClick={() => openEditForm(item)} aria-label={`Edit ${item.title}`}><Pencil /></Button>
                      {item.status !== "archived" && <Button type="button" size="icon" variant="ghost" className="size-8" onClick={() => void changeStatus(item, "archived")} aria-label={`Archive ${item.title}`}><Archive /></Button>}
                      <Button type="button" size="icon" variant="ghost" className="size-8 text-rose-300 hover:text-rose-200" onClick={() => void deleteItem(item)} aria-label={`Delete ${item.title}`}><Trash2 /></Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <div className="rounded-xl border border-border/50 bg-muted/20 px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
        <strong className="text-foreground">Privacy & delivery:</strong> Live items and reminder notifications are scoped to the signed-in Supabase user by row-level security. Demo items stay in component memory only. In-app reminders are checked while this page is open and visible; optional browser pop-ups require permission. Scheduled background push is a separate future backend milestone.
      </div>
    </div>
  );
}
