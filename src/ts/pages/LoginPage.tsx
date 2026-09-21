import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!username.trim()) return;
    localStorage.setItem('userInfo', JSON.stringify({ username: username.trim() }));
    const redirect = new URLSearchParams(location.search).get('redirect') || '/';
    navigate(redirect);
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#010826',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
      }}
    >
      <h1 style={{ marginBottom: 32, fontSize: 28 }}>IdolOrbit</h1>
      <div
        style={{
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 12,
          padding: 32,
          width: 320,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <h2 style={{ margin: '0 0 24px', fontSize: 18, textAlign: 'center' }}>登录</h2>
        <input
          placeholder="输入用户名"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.08)',
            color: '#fff',
            fontSize: 14,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        <button
          onClick={handleLogin}
          disabled={!username.trim()}
          style={{
            width: '100%',
            marginTop: 16,
            padding: '10px 0',
            borderRadius: 8,
            border: 'none',
            background: username.trim() ? '#409EFF' : 'rgba(255,255,255,0.1)',
            color: '#fff',
            fontSize: 14,
            cursor: username.trim() ? 'pointer' : 'not-allowed',
          }}
        >
          登录
        </button>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: 16 }}>
          演示环境，输入任意用户名即可
        </p>
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <a
            href="/"
            style={{ color: '#409EFF', fontSize: 13, textDecoration: 'none' }}
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            ← 返回首页
          </a>
        </div>
      </div>
    </div>
  );
}