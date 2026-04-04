-- Create the blueprints table securely linked to Supabase Auth UUIDs
CREATE TABLE blueprints (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  idea TEXT NOT NULL,
  content JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE blueprints ENABLE ROW LEVEL SECURITY;

-- Allow users to select only their own blueprints
CREATE POLICY "Users can strictly only view their own blueprints."
ON blueprints FOR SELECT
USING ( auth.uid() = user_id );

-- Allow users to insert their own blueprints
CREATE POLICY "Users can strictly insert their own blueprints."
ON blueprints FOR INSERT
WITH CHECK ( auth.uid() = user_id );

-- Allow users to delete their own blueprints
CREATE POLICY "Users can strictly delete their own blueprints."
ON blueprints FOR DELETE
USING ( auth.uid() = user_id );

-- Optional: Create an index for faster querying by user
CREATE INDEX idx_blueprints_user_id ON blueprints(user_id);

-- V2 Track B MIGRATION: 
-- Delete the existing table data and add the new `chat_history` column
DELETE FROM blueprints;
ALTER TABLE blueprints ADD COLUMN chat_history JSONB DEFAULT '[]'::jsonb;


