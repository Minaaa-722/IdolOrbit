import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  const favorites = JSON.parse(localStorage.getItem('favorites') || '[]') as any[];

  const removeFavorite = (id: string) => {
    const updated = favorites.filter((f: any) => f.id !== id);
    localStorage.setItem('favorites', JSON.stringify(updated));
    // Force re-render
    window.location.reload();
  };

  if (!userInfo) {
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
        <p>请先登录</p>
        <a
          href="/login"
          style={{ color: '#409EFF', marginTop: 12 }}
          onClick={(e) => { e.preventDefault(); navigate('/login?redirect=/profile'); }}
        >
          去登录
        </a>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '100vw',
        minHeight: '100vh',
        background: '#010826',
        color: '#fff',
        padding: 24,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: 22 }}>{userInfo.username} 的收藏</h1>
          <a
            href="/"
            style={{ color: '#409EFF', textDecoration: 'none', fontSize: 14 }}
            onClick={(e) => { e.preventDefault(); navigate('/'); }}
          >
            ← 返回首页
          </a>
        </div>

        {favorites.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>暂无收藏的行程</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {favorites.map((item: any) => (
              <div
                key={item.id}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: 12,
                  padding: 16,
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>{item.title}</h3>
                    <p style={{ margin: '4px 0', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                      {item.idolName} · {item.date} · {item.city}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFavorite(item.id)}
                    style={{
                      background: 'rgba(255,80,80,0.2)',
                      color: '#ff5050',
                      border: '1px solid rgba(255,80,80,0.3)',
                      borderRadius: 6,
                      padding: '4px 10px',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    取消收藏
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}