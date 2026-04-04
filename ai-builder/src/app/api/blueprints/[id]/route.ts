import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const supabase = await createClient();
    
    // Auth Validation
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Attempt Deletion. 
    // Secure via RLS. The row will not be deleted if user_id doesn't match the row's owner.
    const { error: deleteError } = await supabase
      .from('blueprints')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Database Deletion Error:', deleteError);
      return NextResponse.json({ error: 'Failed to delete blueprint.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error('Delete API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
