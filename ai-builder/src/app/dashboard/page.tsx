import { createClient } from '@/lib/supabase/server'
import SignOutButton from '@/components/SignOutButton'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch the data
  const { data: blueprints, error } = await supabase
    .from('blueprints')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching blueprints:', error)
  }

  return (
    <div style={{
      minHeight: '100vh',
      padding: '4rem 2rem',
      maxWidth: '1000px',
      margin: '0 auto'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem' }} className="glow-text">Your Blueprints</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <a href="/" style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'var(--glass-bg)',
            color: 'white',
            border: '1px solid var(--glass-border)',
            textDecoration: 'none',
            fontWeight: 'bold'
          }}>New Blueprint</a>
          <SignOutButton />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {(!blueprints || blueprints.length === 0) ? (
          <div style={{
            padding: '3rem',
            textAlign: 'center',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '16px',
            color: 'var(--text-secondary)'
          }}>
            You haven't generated any product blueprints yet.
          </div>
        ) : (
          blueprints.map(bp => (
            <div key={bp.id} style={{
               padding: '1.5rem',
               background: 'rgba(255,255,255,0.05)',
               backdropFilter: 'blur(12px)',
               borderRadius: '16px',
               border: '1px solid var(--glass-border)'
            }}>
              <h3 style={{ color: 'var(--accent-cyan)', marginBottom: '0.5rem', fontSize: '1.2rem' }}>
                {bp.content.problemStatement || "Project Blueprint"}
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontStyle: 'italic' }}>
                Prompt: "{bp.idea}"
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <strong style={{color: 'white'}}>Frontend:</strong> {bp.content.techStack?.frontend}
                </div>
                <div>
                  <strong style={{color: 'white'}}>Backend:</strong> {bp.content.techStack?.backend}
                </div>
              </div>

              <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Generated on: {new Date(bp.created_at).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
