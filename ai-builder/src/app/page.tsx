"use client";

import { useState } from 'react';
import styles from './page.module.css';

interface Blueprint {
  problemStatement: string;
  targetAudience: string[];
  features: {
    mvp: string[];
    advanced: string[];
  };
  techStack: {
    frontend: string;
    backend: string;
    database: string;
    rationale: string;
  };
  databaseSchema: { table: string; columns: string[] }[];
  apiDesign: { method: string; endpoint: string; description: string }[];
  starterCode: string;
}

import SignOutButton from '@/components/SignOutButton';

export default function Home() {
  const [idea, setIdea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);

  const handleGenerate = async () => {
    if (!idea.trim()) return;
    setIsLoading(true);
    setError(null);
    setBlueprint(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate blueprint');
      }

      setBlueprint(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div style={{ position: 'absolute', top: '2rem', right: '2rem', display: 'flex', gap: '1rem' }}>
        <a href="/dashboard" style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'var(--glass-bg)',
            color: 'white',
            border: '1px solid var(--glass-border)',
            textDecoration: 'none',
            fontWeight: 'bold'
          }}>Dashboard</a>
        <SignOutButton />
      </div>

      <header className={styles.hero}>
        <h1 className={`${styles.title} glow-text`}>AI Product Builder</h1>
        <p className={styles.subtitle}>
          Transform your raw concept into a structured, developer-ready blueprint.
        </p>
      </header>

      <section className={styles.inputWrapper}>
        <textarea 
          className={styles.textarea}
          placeholder="Describe your app or platform idea (e.g. 'A marketplace for local artisan coffee roasters to sell subscriptions...')"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
        />
        <button 
          className={styles.button} 
          onClick={handleGenerate}
          disabled={isLoading || !idea.trim()}
        >
          {isLoading ? 'Architecting...' : 'Generate Blueprint'}
        </button>
      </section>

      {error && (
        <div className={styles.error}>
          {error}
        </div>
      )}

      {isLoading && (
        <div className={styles.loadingWrapper}>
          <div className={styles.loader}></div>
          <p className="glow-text">Synthesizing architecture, please wait...</p>
        </div>
      )}

      {blueprint && (
        <main className={styles.dashboard}>
          
          <div className={`glass ${styles.card} ${styles.fullWidth}`}>
            <h3 className={styles.cardTitle}>Executive Summary</h3>
            <div className={styles.subSection}>
              <h4>Problem Statement</h4>
              <p>{blueprint.problemStatement}</p>
            </div>
            <div className={styles.subSection}>
              <h4>Target Audience</h4>
              <ul className={styles.list}>
                {blueprint.targetAudience.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          </div>

          <div className={`glass ${styles.card}`}>
            <h3 className={styles.cardTitle}>Feature Breakdown</h3>
            <div className={styles.subSection}>
              <h4>MVP Features</h4>
              <ul className={styles.list}>
                {blueprint.features.mvp.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
            <div className={styles.subSection}>
              <h4>V2 (Advanced)</h4>
              <ul className={styles.list}>
                {blueprint.features.advanced.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          </div>

          <div className={`glass ${styles.card}`}>
            <h3 className={styles.cardTitle}>Tech Stack Recommendation</h3>
            <ul className={styles.list}>
              <li><strong>Frontend:</strong> {blueprint.techStack.frontend}</li>
              <li><strong>Backend:</strong> {blueprint.techStack.backend}</li>
              <li><strong>Database:</strong> {blueprint.techStack.database}</li>
            </ul>
            <p style={{marginTop: '1rem', color: 'var(--text-secondary)'}}>{blueprint.techStack.rationale}</p>
          </div>

          <div className={`glass ${styles.card}`}>
            <h3 className={styles.cardTitle}>Database Schema</h3>
            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
              {blueprint.databaseSchema.map((t, i) => (
                <div key={i}>
                  <strong style={{color: 'var(--accent-purple)'}}>{t.table}</strong>
                  <div style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                    {t.columns.join(' | ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`glass ${styles.card}`}>
            <h3 className={styles.cardTitle}>API Design</h3>
            <ul style={{listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem'}}>
              {blueprint.apiDesign.map((api, i) => (
                <li key={i} style={{background: 'rgba(0,0,0,0.3)', padding: '0.8rem', borderRadius: '8px'}}>
                  <span style={{color: 'var(--accent-cyan)', fontWeight: 'bold'}}>{api.method}</span> {api.endpoint}
                  <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.3rem'}}>{api.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className={`glass ${styles.card} ${styles.fullWidth}`}>
            <h3 className={styles.cardTitle}>Starter Code</h3>
            <pre className={styles.preBlock}>
              <code>{blueprint.starterCode}</code>
            </pre>
          </div>

        </main>
      )}
    </div>
  );
}
