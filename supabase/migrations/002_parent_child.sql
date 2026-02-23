-- Parent-child relationship table
CREATE TABLE parent_child (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(parent_id, child_id)
);

CREATE INDEX idx_parent_child_parent ON parent_child(parent_id);
CREATE INDEX idx_parent_child_child ON parent_child(child_id);

-- Invite codes for linking parent-child accounts
CREATE TABLE invite_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code TEXT UNIQUE NOT NULL,
  used_by UUID REFERENCES auth.users(id),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add problem_format column to practice_sessions
ALTER TABLE practice_sessions ADD COLUMN IF NOT EXISTS problem_format TEXT DEFAULT 'standard';

-- Enable RLS
ALTER TABLE parent_child ENABLE ROW LEVEL SECURITY;
ALTER TABLE invite_codes ENABLE ROW LEVEL SECURITY;

-- Parent-child RLS policies
CREATE POLICY "Parents can view own children"
  ON parent_child FOR SELECT
  USING (auth.uid() = parent_id);

CREATE POLICY "Parents can add children"
  ON parent_child FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Parents can remove children"
  ON parent_child FOR DELETE
  USING (auth.uid() = parent_id);

-- Invite codes RLS
CREATE POLICY "Parents can manage own invite codes"
  ON invite_codes FOR SELECT
  USING (auth.uid() = parent_id);

CREATE POLICY "Parents can create invite codes"
  ON invite_codes FOR INSERT
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Anyone can read invite codes by code"
  ON invite_codes FOR SELECT
  USING (true);

CREATE POLICY "Users can claim invite codes"
  ON invite_codes FOR UPDATE
  USING (used_by IS NULL);

-- Allow parents to view their children's profiles
CREATE POLICY "Parents can view children profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_child
      WHERE parent_child.parent_id = auth.uid()
      AND parent_child.child_id = profiles.id
    )
  );

-- Allow parents to view their children's practice sessions
CREATE POLICY "Parents can view children practice sessions"
  ON practice_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_child
      WHERE parent_child.parent_id = auth.uid()
      AND parent_child.child_id = practice_sessions.user_id
    )
  );

-- Allow parents to view their children's topic progress
CREATE POLICY "Parents can view children topic progress"
  ON topic_progress FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM parent_child
      WHERE parent_child.parent_id = auth.uid()
      AND parent_child.child_id = topic_progress.user_id
    )
  );

-- Allow parents to view their children's practice attempts
CREATE POLICY "Parents can view children practice attempts"
  ON practice_attempts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM practice_sessions
      JOIN parent_child ON parent_child.child_id = practice_sessions.user_id
      WHERE practice_sessions.id = practice_attempts.practice_session_id
      AND parent_child.parent_id = auth.uid()
    )
  );

-- Admin policies: admins can read everything
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN')
  );

CREATE POLICY "Admins can view all practice sessions"
  ON practice_sessions FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN')
  );

CREATE POLICY "Admins can view all topic progress"
  ON topic_progress FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'ADMIN')
  );

-- Update handle_new_user to support role from signup metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'Student'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'STUDENT')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
