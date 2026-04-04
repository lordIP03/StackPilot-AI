"use client";

import { useState } from 'react';
import { login, signup } from './actions';

export default function LoginForm({ error }: { error?: string }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const activeTabStyle = {
    flex: 1,
    padding: '0.8rem',
    borderRadius: '12px',
    background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-purple))',
    color: 'white',
    border: 'none',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  };

  const inactiveTabStyle = {
    flex: 1,
    padding: '0.8rem',
    borderRadius: '12px',
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  };

  return (
    <div style={{
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        display: 'flex', 
        flexDirection: 'column', 
        gap: '0',
        maxWidth: '400px',
        width: '100%',
        padding: '2rem',
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(12px)',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
      }}>
        
        <div style={{
          display: 'flex', 
          background: 'rgba(0,0,0,0.5)', 
          borderRadius: '16px', 
          padding: '0.4rem',
          marginBottom: '2rem'
        }}>
          <button 
            type="button" 
            onClick={() => setMode('login')} 
            style={mode === 'login' ? activeTabStyle : inactiveTabStyle}
          >
            Sign In
          </button>
          <button 
            type="button" 
            onClick={() => setMode('signup')} 
            style={mode === 'signup' ? activeTabStyle : inactiveTabStyle}
          >
            Sign Up
          </button>
        </div>

        <form action={mode === 'login' ? login : signup} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{textAlign: 'center', marginBottom: '0.5rem'}}>
            <h1 style={{fontSize: '2rem', marginBottom: '0.5rem'}} className="glow-text">
              {mode === 'login' ? 'Welcome Back' : 'Get Started'}
            </h1>
            <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>
              {mode === 'login' ? 'Enter your credentials to continue.' : 'Create a new account.'}
            </p>
          </div>

          {error && (
            <div style={{
              padding: '1rem', 
              background: 'rgba(255, 77, 77, 0.1)', 
              color: '#ff4d4d', 
              borderRadius: '8px',
              border: '1px solid rgba(255, 77, 77, 0.3)',
              textAlign: 'center',
              fontSize: '0.9rem'
            }}>
              {error}
            </div>
          )}

          <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
            <input 
              id="email" 
              name="email" 
              type="email"
              placeholder="Email address"
              required 
              style={{
                padding: '1rem',
                borderRadius: '12px',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid var(--glass-border)',
                color: 'white',
                fontSize: '1rem'
              }}
            />
          </div>

          <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
            <input 
              id="password" 
              name="password" 
              type="password" 
              placeholder="Password"
              required 
              style={{
                padding: '1rem',
                borderRadius: '12px',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid var(--glass-border)',
                color: 'white',
                fontSize: '1rem'
              }}
            />
          </div>

          <button 
            type="submit" 
            style={{
              width: '60px',
              height: '60px',
              margin: '1rem auto 0 auto',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
              color: 'white',
              border: 'none',
              fontSize: '1.8rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(69, 250, 255, 0.3)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 0 30px rgba(139, 43, 255, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(69, 250, 255, 0.3)';
            }}
          >
            &gt;
          </button>
        </form>

      </div>
    </div>
  );
}
