"use client";

import { useState } from 'react';
import Sidebar from './Sidebar';
import MainArea from './MainArea';

export interface Blueprint {
  id?: string;
  created_at?: string;
  idea: string;
  problemStatement?: string;
  targetAudience?: string[];
  features?: { mvp: string[]; advanced: string[] };
  techStack?: { frontend: string; backend: string; database: string; rationale: string };
  databaseSchema?: { table: string; columns: string[] }[];
  apiDesign?: { method: string; endpoint: string; description: string }[];
  starterCode?: string;
}

export interface BlueprintRecord {
  id: string;
  user_id: string;
  idea: string;
  content: Blueprint;
  chat_history?: { role: string; content: string }[];
  created_at: string;
}

export default function ChatLayout({ initialBlueprints }: { initialBlueprints: BlueprintRecord[] }) {
  const [blueprints, setBlueprints] = useState<BlueprintRecord[]>(initialBlueprints);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Derive active blueprint
  const activeBlueprint = selectedId ? blueprints.find(b => b.id === selectedId) || null : null;

  const handleDeleteChat = async (id: string) => {
    // Optimistic UI Removal
    setBlueprints(prev => prev.filter(b => b.id !== id));
    if (selectedId === id) setSelectedId(null);

    try {
       await fetch(`/api/blueprints/${id}`, { method: 'DELETE' });
    } catch(err) {
       console.error("Failed to delete chat remotely", err);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', maxHeight: '100vh', overflow: 'hidden', background: '#212121', color: 'white' }}>
      
      {/* Sidebar */}
      <div style={{
        width: isSidebarOpen ? '260px' : '0',
        transition: 'width 0.3s ease',
        background: '#171717',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0
      }}>
        <Sidebar 
          blueprints={blueprints} 
          selectedId={selectedId} 
          onSelect={(id: string) => setSelectedId(id)} 
          onNewChat={() => setSelectedId(null)}
          onDeleteChat={handleDeleteChat}
        />
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
        
        {/* Toggle button on left edge */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            position: 'absolute',
            top: '1rem',
            left: '1rem',
            background: 'transparent',
            border: 'none',
            color: '#b4b4b4',
            cursor: 'pointer',
            zIndex: 10,
            fontSize: '1.2rem'
          }}
          title={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          ☰
        </button>

        <MainArea 
          activeBlueprint={activeBlueprint} 
          onNewBlueprintGenerated={(newRecord) => {
            setBlueprints(prev => {
              const existingIdx = prev.findIndex(p => p.id === newRecord.id);
              if (existingIdx > -1) {
                const next = [...prev];
                next[existingIdx] = newRecord;
                return next;
              }
              return [newRecord, ...prev];
            });
            setSelectedId(newRecord.id);
          }}
        />
      </div>

    </div>
  );
}
