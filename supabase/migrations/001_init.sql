-- Portia Math Tutor - Database Schema
-- Run this in Supabase SQL Editor

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT DEFAULT 'STUDENT' CHECK (role IN ('STUDENT', 'PARENT', 'ADMIN')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'Student'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Topics
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  sort_order INT DEFAULT 0,
  icon_url TEXT
);

-- Lessons
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty INT DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lesson Steps
CREATE TABLE lesson_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  step_number INT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  example TEXT,
  hint TEXT,
  image_url TEXT
);

-- Practice Sessions
CREATE TABLE practice_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id),
  difficulty TEXT DEFAULT 'easy',
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  score NUMERIC(5,2),
  total_problems INT DEFAULT 10,
  correct_count INT DEFAULT 0
);

-- Practice Attempts
CREATE TABLE practice_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  practice_session_id UUID NOT NULL REFERENCES practice_sessions(id) ON DELETE CASCADE,
  problem_text TEXT NOT NULL,
  correct_answer TEXT NOT NULL,
  user_answer TEXT,
  is_correct BOOLEAN,
  hints_used INT DEFAULT 0,
  time_spent_seconds INT,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- Topic Progress
CREATE TABLE topic_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id),
  mastery_level NUMERIC(5,2) DEFAULT 0,
  total_attempts INT DEFAULT 0,
  correct_attempts INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  best_streak INT DEFAULT 0,
  last_practiced_at TIMESTAMPTZ,
  UNIQUE(user_id, topic_id)
);

-- Indexes
CREATE INDEX idx_lessons_topic ON lessons(topic_id);
CREATE INDEX idx_lesson_steps_lesson ON lesson_steps(lesson_id);
CREATE INDEX idx_practice_sessions_user ON practice_sessions(user_id);
CREATE INDEX idx_practice_sessions_topic ON practice_sessions(topic_id);
CREATE INDEX idx_practice_attempts_session ON practice_attempts(practice_session_id);
CREATE INDEX idx_topic_progress_user ON topic_progress(user_id);
CREATE INDEX idx_topic_progress_topic ON topic_progress(topic_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE practice_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE topic_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Topics: everyone can read (public content)
CREATE POLICY "Topics are publicly readable"
  ON topics FOR SELECT USING (true);

-- Lessons: everyone can read
CREATE POLICY "Lessons are publicly readable"
  ON lessons FOR SELECT USING (true);

-- Lesson Steps: everyone can read
CREATE POLICY "Lesson steps are publicly readable"
  ON lesson_steps FOR SELECT USING (true);

-- Practice Sessions: users can CRUD their own
CREATE POLICY "Users can view own practice sessions"
  ON practice_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own practice sessions"
  ON practice_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own practice sessions"
  ON practice_sessions FOR UPDATE USING (auth.uid() = user_id);

-- Practice Attempts: users can CRUD their own (via session ownership)
CREATE POLICY "Users can view own practice attempts"
  ON practice_attempts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM practice_sessions
    WHERE practice_sessions.id = practice_attempts.practice_session_id
    AND practice_sessions.user_id = auth.uid()
  ));
CREATE POLICY "Users can create own practice attempts"
  ON practice_attempts FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM practice_sessions
    WHERE practice_sessions.id = practice_attempts.practice_session_id
    AND practice_sessions.user_id = auth.uid()
  ));

-- Topic Progress: users can CRUD their own
CREATE POLICY "Users can view own topic progress"
  ON topic_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own topic progress"
  ON topic_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own topic progress"
  ON topic_progress FOR UPDATE USING (auth.uid() = user_id);
