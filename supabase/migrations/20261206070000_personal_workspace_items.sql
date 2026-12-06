-- VYRON Personal Workspace Items
-- Tasks, notes and in-app reminder scheduling. User data is private by default.
-- Reminders are stored here; delivery is client-side while VYRON is open until
-- a trusted scheduled/push worker is configured.

CREATE TABLE IF NOT EXISTS public.personal_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL DEFAULT 'task'
    CHECK (item_type IN ('task', 'note')),
  title TEXT NOT NULL
    CHECK (char_length(btrim(title)) BETWEEN 1 AND 180),
  body TEXT,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'completed', 'archived')),
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high')),
  due_at TIMESTAMPTZ,
  reminder_at TIMESTAMPTZ,
  reminder_notified_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_personal_items_owner_created
  ON public.personal_items (owner_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_personal_items_owner_due
  ON public.personal_items (owner_id, due_at ASC)
  WHERE deleted_at IS NULL AND status = 'open' AND due_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_personal_items_due_reminders
  ON public.personal_items (reminder_at ASC)
  WHERE deleted_at IS NULL
    AND item_type = 'task'
    AND status = 'open'
    AND reminder_at IS NOT NULL
    AND reminder_notified_at IS NULL;

ALTER TABLE public.personal_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS personal_items_select_own ON public.personal_items;
CREATE POLICY personal_items_select_own
  ON public.personal_items
  FOR SELECT
  TO authenticated
  USING (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS personal_items_insert_own ON public.personal_items;
CREATE POLICY personal_items_insert_own
  ON public.personal_items
  FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS personal_items_update_own ON public.personal_items;
CREATE POLICY personal_items_update_own
  ON public.personal_items
  FOR UPDATE
  TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS personal_items_delete_own ON public.personal_items;
CREATE POLICY personal_items_delete_own
  ON public.personal_items
  FOR DELETE
  TO authenticated
  USING (owner_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.set_personal_items_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_personal_items_updated_at ON public.personal_items;
CREATE TRIGGER trg_personal_items_updated_at
  BEFORE UPDATE ON public.personal_items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_personal_items_updated_at();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_items TO authenticated;


-- Keep the notification header functional when this CLI migration is applied
-- without replaying the separate architecture-folder identity migrations.
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Existing installations may have created this table before the personal
-- workspace migration. Ensure inserts inherit the authenticated user in both
-- the older schema and a fresh CLI-only installation.
ALTER TABLE public.notifications ALTER COLUMN user_id SET DEFAULT auth.uid();

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

DROP POLICY IF EXISTS personal_notifications_select_own ON public.notifications;
CREATE POLICY personal_notifications_select_own
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS personal_notifications_insert_own ON public.notifications;
CREATE POLICY personal_notifications_insert_own
  ON public.notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS personal_notifications_delete_own ON public.notifications;
CREATE POLICY personal_notifications_delete_own
  ON public.notifications
  FOR DELETE
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;

-- Allow signed-in users to update their own read state.
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
