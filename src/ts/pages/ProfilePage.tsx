import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFavorites from '../store/useFavorites';
import type { Schedule } from '../types.d';

const activityTypes: Record<Schedule['type'], string> = {
  concert: '演唱会',
  fanmeeting: '粉丝见面会',
  event: '公开活动',
  livestream: '线上直播',
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  const { favorites, removeFavorite } = useFavorites();

  const toggleDetails = (id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
            {favorites.map((item) => (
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
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: 16 }}>
                      <button
                        type="button"
                        aria-expanded={expandedIds.has(item.id)}
                        onClick={() => toggleDetails(item.id)}
                        style={{
                          padding: 0,
                          border: 0,
                          background: 'transparent',
                          color: '#fff',
                          textAlign: 'left',
                          cursor: 'pointer',
                          font: 'inherit',
                        }}
                      >
                        {item.title}
                      </button>
                    </h3>
                    <p style={{ margin: '4px 0', fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
                      {item.idolName} · {item.date} · {item.type === 'livestream' ? item.platform : item.city}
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
                <button
                  type="button"
                  aria-expanded={expandedIds.has(item.id)}
                  onClick={() => toggleDetails(item.id)}
                  style={{
                    marginTop: 8,
                    padding: '5px 9px',
                    border: '1px solid rgba(64,158,255,0.3)',
                    borderRadius: 6,
                    background: 'rgba(64,158,255,0.12)',
                    color: '#75baff',
                    cursor: 'pointer',
                    fontSize: 12,
                  }}
                >
                  {expandedIds.has(item.id) ? '收起详情' : '查看活动详情'}
                </button>
                {expandedIds.has(item.id) && (
                  <section
                    aria-label={`${item.title}的活动详情`}
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTop: '1px solid rgba(255,255,255,0.1)',
                      fontSize: 13,
                      lineHeight: 1.7,
                    }}
                  >
                    <div><span style={detailLabelStyle}>活动类型：</span>{activityTypes[item.type]}</div>
                    <div>
                      <span style={detailLabelStyle}>艺人：</span>
                      {item.idolName}{item.groupName && ` · ${item.groupName}`}
                    </div>
                    <div><span style={detailLabelStyle}>日期：</span><time dateTime={item.date}>{item.date}</time></div>
                    <div>
                      <span style={detailLabelStyle}>地点：</span>
                      {item.type === 'livestream' ? item.platform : `${item.city} · ${item.country}`}
                    </div>
                    <p style={{ margin: '8px 0 0', color: 'rgba(255,255,255,0.78)' }}>
                      {item.description || '暂无更多活动介绍。'}
                    </p>
                  </section>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const detailLabelStyle: React.CSSProperties = {
  color: 'rgba(255,255,255,0.5)',
};
