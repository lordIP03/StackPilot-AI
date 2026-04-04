import { createClient } from '@/lib/supabase/server';
import ChatLayout from '@/components/chat/ChatLayout';

export default async function Home() {
  const supabase = await createClient();

  // Fetch the user's historical architectures
  const { data: blueprints } = await supabase
    .from('blueprints')
    .select('*')
    .order('created_at', { ascending: false });

  // Optional: check user mapping directly here, though middleware protects it
  
  return <ChatLayout initialBlueprints={blueprints || []} />;
}
