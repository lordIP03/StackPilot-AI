import { signout } from '@/app/login/actions'

export default function SignOutButton() {
  return (
    <form action={signout}>
      <button 
        type="submit" 
        style={{
          padding: '0.5rem 1rem',
          borderRadius: '8px',
          background: 'rgba(255, 77, 77, 0.1)',
          color: '#ff4d4d',
          border: '1px solid rgba(255, 77, 77, 0.3)',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Sign Out
      </button>
    </form>
  )
}
