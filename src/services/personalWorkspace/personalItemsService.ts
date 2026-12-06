import { supabase } from "@/lib/supabaseClient";

export type PersonalItemType = "task" | "note";
export type PersonalItemStatus = "open" | "completed" | "archived";
export type PersonalItemPriority = "low" | "normal" | "high";

export interface PersonalItem {
  id: string;
  owner_id: string;
  item_type: PersonalItemType;
  title: string;
  body: string | null;
  status: PersonalItemStatus;
  priority: PersonalItemPriority;
  due_at: string | null;
  reminder_at: string | null;
  reminder_notified_at: string | null;
  completed_at: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface PersonalItemDraft {
  item_type: PersonalItemType;
  title: string;
  body: string | null;
  status: PersonalItemStatus;
  priority: PersonalItemPriority;
  due_at: string | null;
  reminder_at: string | null;
  timezone: string;
}

function unwrapError(error: unknown): Error {
  if (error instanceof Error) return error;
  if (error && typeof error === "object" && "message" in error) {
    return new Error(String(error.message));
  }
  return new Error("The personal workspace request failed.");
}

export const personalItemsService = {
  async list(): Promise<PersonalItem[]> {
    const { data, error } = await supabase
      .from("personal_items")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (error) throw unwrapError(error);
    return (data ?? []) as unknown as PersonalItem[];
  },

  async create(draft: PersonalItemDraft): Promise<PersonalItem> {
    const { data, error } = await supabase
      .from("personal_items")
      .insert({
        ...draft,
        // owner_id is assigned by the database default auth.uid().
        reminder_notified_at: null,
        completed_at: draft.status === "completed" ? new Date().toISOString() : null,
      })
      .select("*")
      .single();

    if (error) throw unwrapError(error);
    return data as unknown as PersonalItem;
  },

  async update(id: string, draft: PersonalItemDraft): Promise<PersonalItem> {
    const { data, error } = await supabase
      .from("personal_items")
      .update({
        ...draft,
        reminder_notified_at: null,
        completed_at: draft.status === "completed" ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw unwrapError(error);
    return data as unknown as PersonalItem;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase
      .from("personal_items")
      .delete()
      .eq("id", id);

    if (error) throw unwrapError(error);
  },

  /**
   * Claims an outstanding reminder atomically. The RLS policy limits the
   * update to the signed-in owner; the NULL predicate prevents duplicate
   * notifications from two open tabs claiming the same reminder.
   */
  async claimReminder(id: string): Promise<boolean> {
    const { data, error } = await supabase
      .from("personal_items")
      .update({ reminder_notified_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "open")
      .is("reminder_notified_at", null)
      .select("id")
      .maybeSingle();

    if (error) throw unwrapError(error);
    return Boolean(data);
  },

  /** Persist a due reminder in the signed-in user's in-app notification feed. */
  async createReminderNotification(itemTitle: string): Promise<void> {
    const { error } = await supabase
      .from("notifications")
      .insert({
        title: "Task reminder",
        content: itemTitle,
        is_read: false,
      });

    if (error) throw unwrapError(error);
  },

  async releaseReminderClaim(id: string): Promise<void> {
    const { error } = await supabase
      .from("personal_items")
      .update({ reminder_notified_at: null })
      .eq("id", id);

    if (error) throw unwrapError(error);
  },
};
