"use client";

import { BlueprintRecord } from './ChatLayout';
import SignOutButton from '../SignOutButton';

interface SidebarProps {
  blueprints: BlueprintRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export default function Sidebar({ blueprints, selectedId, onSelect, onNewChat, onDeleteChat }: SidebarProps) {
  
  return (
    <div style={{ width: '260px', display: 'flex', flexDirection: 'column', height: '100vh', maxHeight: '100vh', padding: '0.8rem', overflow: 'hidden' }}>
      
      {/* Top Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <button 
          onClick={onNewChat}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.8rem',
            background: 'transparent',
            border: 'none',
            color: 'white',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            textAlign: 'left'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#2f2f2f'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <span style={{ fontSize: '1.2rem' }}>+</span> New chat
        </button>
        <button 
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            background: 'transparent',
            border: 'none',
            color: 'white',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#2f2f2f'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          title="Search chats"
        >
          🔍
        </button>
      </div>

      {/* History List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <p style={{ color: '#666', fontSize: '0.75rem', fontWeight: 'bold', padding: '0 0.8rem 0.5rem', margin: 0 }}>
          Your chats
        </p>
        
        {blueprints.map(bp => {
          // extract a fun title (first 4 words of idea)
          const words = bp.idea.split(' ');
          const title = words.slice(0, 4).join(' ') + (words.length > 4 ? '...' : '');

          return (
            <div 
              key={bp.id}
              onClick={() => onSelect(bp.id)}
              style={{
                padding: '0.6rem 0.8rem',
                margin: '0.2rem 0',
                borderRadius: '8px',
                cursor: 'pointer',
                color: selectedId === bp.id ? 'white' : '#ececec',
                background: selectedId === bp.id ? '#2f2f2f' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.9rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
              onMouseEnter={(e) => { if (selectedId !== bp.id) e.currentTarget.style.background = '#2a2a2a' }}
              onMouseLeave={(e) => { if (selectedId !== bp.id) e.currentTarget.style.background = 'transparent' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
                <div style={{ 
                  width: '16px', height: '16px', borderRadius: '50%', background: 'linear-gradient(45deg, #00C6FF, #0072FF)', marginRight: '0.5rem', flexShrink: 0 
                }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteChat(bp.id);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#666',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  visibility: selectedId === bp.id ? 'visible' : 'hidden'
                }}
                title="Delete chat"
                onMouseEnter={(e) => e.currentTarget.style.color = '#ff4d4d'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#666'}
              >
                🗑️
              </button>
            </div>
          )
        })}

        {blueprints.length === 0 && (
          <div style={{ padding: '0.8rem', color: '#666', fontSize: '0.8rem' }}>No historical chats found.</div>
        )}
      </div>

      {/* Bottom Profile Area */}
      <div style={{ borderTop: '1px solid #2f2f2f', paddingTop: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', color: 'white', fontSize: '0.9rem' }}>
           <div style={{ width: '28px', height: '28px', background: '#ccc', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 'bold' }}>U</div>
           Account
        </div>
        <SignOutButton />
      </div>

    </div>
  );
}
