"use client";

import { useState } from 'react';
import { BlueprintRecord } from './ChatLayout';

interface MainAreaProps {
  activeBlueprint: BlueprintRecord | null;
  onNewBlueprintGenerated: (record: BlueprintRecord) => void;
}

export default function MainArea({ activeBlueprint, onNewBlueprintGenerated }: MainAreaProps) {
  const [idea, setIdea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (submitIdea: string) => {
    if (!submitIdea.trim()) return;
    setIsLoading(true);
    setError(null);
    setIdea("");

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          idea: submitIdea,
          blueprintId: activeBlueprint?.id // Send the active chain to continue conversation!
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate blueprint');

      // data is the securely updated Row Object directly from Supabase!
      onNewBlueprintGenerated(data);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate(idea);
    }
  };

  const isEmptyState = !activeBlueprint && !isLoading;

  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const handleSurpriseMe = () => {
    const ideas = [
      "A gamified habit tracker that levels up an RPG character.",
      "An AI tool to automatically convert YouTube videos into SEO-optimized blog posts.",
      "A marketplace for independent hardware developers to sell custom mechanical keyboard parts.",
      "A micro-SaaS that analyzes GitHub repositories and generates comprehensive technical documentation.",
      "A personal finance dashboard focusing exclusively on tracking crypto dividend yields."
    ];
    setIdea(ideas[Math.floor(Math.random() * ideas.length)]);
    setShowPlusMenu(false);
  };

  const handleExport = () => {
    if (!activeBlueprint) return;
    const blob = new Blob([JSON.stringify(activeBlueprint.content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blueprint-${activeBlueprint.id}.json`;
    a.click();
    setShowPlusMenu(false);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', background: '#212121', height: '100vh', maxHeight: '100vh', overflow: 'hidden' }}>
      
      {/* Scrollable Output Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4rem 2rem 8rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {isEmptyState ? (
          <div style={{ margin: 'auto', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', color: '#ececec', fontWeight: 500 }}>Ready when you are.</h2>
          </div>
        ) : activeBlueprint ? (
          <div style={{ width: '100%', maxWidth: '850px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Render True Chat History Sequence */}
            {activeBlueprint.chat_history?.filter(msg => msg.role !== 'system').map((msg, idx) => {
              
              if (msg.role === 'user') {
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <div style={{ background: '#2f2f2f', padding: '1rem', borderRadius: '16px', maxWidth: '80%', color: '#ececec', lineHeight: '1.5' }}>
                      {msg.content}
                    </div>
                  </div>
                );
              }

              if (msg.role === 'assistant') {
                let conversationalText = "";
                try {
                  const parsed = JSON.parse(msg.content);
                  conversationalText = parsed.message || "";
                } catch(e) {
                  conversationalText = msg.content; // Fallback if somehow literal text
                }

                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'flex-start' }}>
                     <div style={{ display: 'flex', gap: '1rem', maxWidth: '90%' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(45deg, #8B2BFF, #00C6FF)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>AI</div>
                        <div style={{ color: '#ccc', paddingTop: '0.3rem', lineHeight: '1.6' }}>
                          {conversationalText}
                        </div>
                     </div>
                  </div>
                );
              }
            })}

            {/* Persistent rendering of the highly structured actual Architect Blueprint at the bottom */}
            {activeBlueprint.content && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '1rem' }}>
                 <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', marginLeft: '3rem' }}>
                    
                    {/* Executive Summary */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333' }}>
                      <h3 style={{ color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                         ✨ Executive Summary & Market Positioning
                      </h3>
                      <p style={{ color: '#ccc', lineHeight: '1.5' }}>{activeBlueprint.content.problemStatement}</p>
                    </div>

                    {/* Features */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333' }}>
                      <h3 style={{ color: '#fff', marginBottom: '1rem', fontSize: '1.1rem' }}>Feature Breakdown</h3>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div>
                          <h4 style={{ color: '#00C6FF', marginBottom: '0.5rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Core MVP</h4>
                          <ul style={{ paddingLeft: '1.2rem', color: '#ccc', margin: 0 }}>
                            {activeBlueprint.content.features?.mvp?.map((f, i) => <li key={i} style={{marginBottom:'0.5rem'}}>{f}</li>)}
                          </ul>
                        </div>
                        <div>
                          <h4 style={{ color: '#8B2BFF', marginBottom: '0.5rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Advanced Scale</h4>
                          <ul style={{ paddingLeft: '1.2rem', color: '#ccc', margin: 0 }}>
                            {activeBlueprint.content.features?.advanced?.map((f, i) => <li key={i} style={{marginBottom:'0.5rem'}}>{f}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Tech Stack */}
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333' }}>
                      <h3 style={{ color: '#fff', marginBottom: '1rem', fontSize: '1.1rem' }}>Architecture Strategy</h3>
                      <p style={{ color: '#aaa', fontStyle: 'italic', marginBottom: '1rem' }}>"{activeBlueprint.content.techStack?.rationale}"</p>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#666', marginBottom: '0.2rem' }}>Frontend</div>
                          <div style={{ color: 'white', fontWeight: 500 }}>{activeBlueprint.content.techStack?.frontend}</div>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#666', marginBottom: '0.2rem' }}>Backend</div>
                          <div style={{ color: 'white', fontWeight: 500 }}>{activeBlueprint.content.techStack?.backend}</div>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.4)', padding: '1rem', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#666', marginBottom: '0.2rem' }}>Database</div>
                          <div style={{ color: 'white', fontWeight: 500 }}>{activeBlueprint.content.techStack?.database}</div>
                        </div>
                      </div>
                    </div>

                    {/* Starter Code */}
                    {activeBlueprint.content.starterCode && (
                       <div style={{ background: '#0d0d0d', padding: '1.5rem', borderRadius: '12px', border: '1px solid #333', overflowX: 'auto' }}>
                         <h3 style={{ color: '#fff', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between' }}>
                           <span>Core Implementation Code</span>
                           <span style={{ color: '#666', fontWeight: 'normal' }}>TypeScript</span>
                         </h3>
                         <pre style={{ margin: 0, color: '#a8ffb2', fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: '1.5' }}><code>{activeBlueprint.content.starterCode}</code></pre>
                       </div>
                    )}
                 </div>
              </div>
            )}
          </div>
        ) : null}

        {isLoading && (
          <div style={{ margin: 'auto', textAlign: 'center', color: '#ececec', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="loader" style={{ width: '20px', height: '20px', borderTopColor: '#fff', borderRightColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: 'transparent', borderRadius: '50%', borderWidth: '2px', borderStyle: 'solid', animation: 'spin 1s linear infinite' }}></div>
            Architecting blueprint context...
          </div>
        )}

        {error && (
          <div style={{ color: '#ff4d4d', background: 'rgba(255, 77, 77, 0.1)', padding: '1rem', borderRadius: '8px', marginTop: 'auto' }}>
            {error}
          </div>
        )}
      </div>

      {/* Floating Input Area */}
      <div style={{
        position: 'absolute',
        bottom: '2rem',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: '850px',
        padding: '0 1rem'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#2f2f2f',
          borderRadius: '24px',
          padding: '0.5rem 0.8rem',
          boxShadow: '0 0 20px rgba(0,0,0,0.8)'
        }}>
          
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setShowPlusMenu(!showPlusMenu)}
              style={{ background: 'transparent', border: 'none', color: '#ccc', fontWeight: 'bold', fontSize: '1.6rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '50%', transition: 'background 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#444'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              +
            </button>
            
            {showPlusMenu && (
              <div style={{
                position: 'absolute',
                bottom: '120%',
                left: '0',
                background: '#1a1a1a',
                border: '1px solid #333',
                borderRadius: '12px',
                padding: '0.5rem',
                minWidth: '180px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.8)'
              }}>
                <button 
                  onClick={handleSurpriseMe}
                  style={{ background: 'transparent', border: 'none', color: '#eee', padding: '0.6rem 1rem', cursor: 'pointer', textAlign: 'left', borderRadius: '8px', fontSize: '0.9rem' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#333'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  ✨ Surprise Me
                </button>
                <button 
                  onClick={handleExport}
                  disabled={!activeBlueprint}
                  style={{ background: 'transparent', border: 'none', color: activeBlueprint ? '#eee' : '#666', padding: '0.6rem 1rem', cursor: activeBlueprint ? 'pointer' : 'default', textAlign: 'left', borderRadius: '8px', fontSize: '0.9rem' }}
                  onMouseEnter={e => { if (activeBlueprint) e.currentTarget.style.background = '#333' }}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  📥 Export JSON
                </button>
              </div>
            )}
          </div>
          <textarea 
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={activeBlueprint ? "Chat with your architect about this blueprint..." : "Ask anything"}
            rows={1}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: 'white',
              fontSize: '1rem',
              padding: '0.5rem 1rem',
              outline: 'none',
              resize: 'none',
              fontFamily: 'inherit',
              lineHeight: '1.5rem',
              maxHeight: '150px'
            }}
          />
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button style={{ background: 'transparent', border: 'none', color: '#888', fontSize: '1.2rem', cursor: 'pointer' }}>🎤</button>
            <button 
              onClick={() => handleGenerate(idea)}
              disabled={isLoading || !idea.trim()}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: idea.trim() ? '#fff' : '#444',
                color: idea.trim() ? '#000' : '#888',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: idea.trim() ? 'pointer' : 'default',
                transition: 'all 0.2s ease'
              }}
            >
              ⬆
            </button>
          </div>
        </div>
        <div style={{ textAlign: 'center', color: '#666', fontSize: '0.75rem', marginTop: '0.5rem' }}>
          AI Product Builder validates concepts but can make architectural mistakes.
        </div>
      </div>

    </div>
  );
}
