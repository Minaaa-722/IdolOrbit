import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useStore from '../store/useStore';
import type { Schedule } from '../types.d';

const typeOptions: { value: Schedule['type']; label: string }[] = [
  { value: 'concert', label: '演唱会' },
  { value: 'fanmeeting', label: '粉丝见面会' },
  { value: 'event', label: '公开活动' },
  { value: 'livestream', label: '线上直播' },
];

function getUpcomingWeek() {
  const today = new Date();
  const start = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  today.setDate(today.getDate() + 6);
  const end = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  return { start, end };
}

export default function Sidebar() {
  const [idolQuery, setIdolQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const {
    selectedIdols,
    dateRange,
    selectedTypes,
    filteredSchedules,
    schedules,
    idolList,
    setSelectedIdols,
    setDateRange,
    setSelectedTypes,
    clearFilters,
  } = useStore();

  const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
  const visibleIdols = idolList.filter((name) => name.toLowerCase().includes(idolQuery.trim().toLowerCase()));
  const totalCount = schedules.length;
  const allIdolsSelected = idolList.length > 0 && idolList.every((name) => selectedIdols.includes(name));

  // 计算日期范围：所有行程的最早/最晚日期
  const allDates = schedules.map((s) => s.date).sort();
  const minDate = allDates[0] || '';
  const maxDate = allDates[allDates.length - 1] || '';
  const upcomingWeek = getUpcomingWeek();
  const isUpcomingWeek = dateRange?.start === upcomingWeek.start && dateRange.end === upcomingWeek.end;

  const toggleIdol = (name: string) => {
    if (selectedIdols.includes(name)) {
      setSelectedIdols(selectedIdols.filter((n) => n !== name));
    } else {
      setSelectedIdols([...selectedIdols, name]);
    }
  };

  const toggleType = (type: Schedule['type']) => {
    setSelectedTypes(
      selectedTypes.includes(type)
        ? selectedTypes.filter((selectedType) => selectedType !== type)
        : [...selectedTypes, type]
    );
  };

  return (
    <div style={styles.sidebar}>
      {/* 标题 */}
      <div style={styles.title}>IdolOrbit</div>
      <div style={styles.subtitle}>爱豆公开行程地图</div>

      {/* 用户信息 & 导航 */}
      <div style={styles.section}>
        {userInfo ? (
          <div style={styles.userRow}>
            <span style={styles.userName}>{userInfo.username}</span>
            <button
              onClick={() => navigate('/profile')}
              style={styles.navBtn}
            >
              我的收藏
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/login?redirect=' + encodeURIComponent(location.pathname))}
            style={styles.loginBtn}
          >
            登录
          </button>
        )}
      </div>

      {/* 筛选器 */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>筛选</div>

        {/* 爱豆筛选 */}
        <label htmlFor="idol-search" style={styles.label}>搜索爱豆</label>
        <input
          id="idol-search"
          type="search"
          value={idolQuery}
          onChange={(event) => setIdolQuery(event.target.value)}
          placeholder="输入爱豆姓名"
          style={{ ...styles.dateInput, display: 'block', width: '100%', boxSizing: 'border-box', margin: '6px 0 10px' }}
        />
        {visibleIdols.length === 0 && <p role="status" style={styles.label}>未找到匹配爱豆</p>}
        <div style={styles.checkboxGroup}>
          {visibleIdols.map((name) => (
            <label key={name} style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={selectedIdols.includes(name)}
                onChange={() => toggleIdol(name)}
                style={styles.checkbox}
              />
              <span
                style={{
                  ...styles.checkboxText,
                  color:
                    selectedIdols.includes(name)
                      ? '#fff'
                      : 'rgba(255,255,255,0.4)',
                }}
              >
                {name}
              </span>
            </label>
          ))}
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={allIdolsSelected}
              onChange={(event) => setSelectedIdols(event.target.checked ? idolList : [])}
              style={styles.checkbox}
            />
            <span
              style={{
                ...styles.checkboxText,
                color: allIdolsSelected ? '#fff' : 'rgba(255,255,255,0.4)',
              }}
            >
              全部爱豆
            </span>
          </label>
        </div>
        {selectedIdols.length === 0 && <div style={styles.label}>未选择时显示所有爱豆的活动</div>}

        {/* 日期筛选 */}
        <div style={{ ...styles.label, marginTop: 12 }}>日期范围</div>
        <button
          type="button"
          aria-pressed={isUpcomingWeek}
          onClick={() => setDateRange(isUpcomingWeek ? null : upcomingWeek)}
          style={{ ...styles.quickFilter, ...(isUpcomingWeek ? styles.quickFilterActive : {}) }}
        >
          未来 7 天
        </button>
        <div style={styles.dateRow}>
          <input
            type="date"
            value={dateRange?.start || ''}
            min={minDate}
            max={maxDate}
            onChange={(e) =>
              setDateRange({
                start: e.target.value,
                end: dateRange?.end || '',
              })
            }
            style={styles.dateInput}
          />
          <span style={styles.dateSep}>~</span>
          <input
            type="date"
            value={dateRange?.end || ''}
            min={minDate}
            max={maxDate}
            onChange={(e) =>
              setDateRange({
                start: dateRange?.start || '',
                end: e.target.value,
              })
            }
            style={styles.dateInput}
          />
        </div>

        <div style={{ ...styles.label, marginTop: 12 }}>活动类型</div>
        <div style={styles.typeFilters}>
          {typeOptions.map(({ value, label }) => {
            const active = selectedTypes.includes(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleType(value)}
                style={{ ...styles.quickFilter, ...(active ? styles.quickFilterActive : {}) }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 清除筛选 */}
        {(selectedIdols.length > 0 || dateRange !== null || selectedTypes.length > 0) && (
          <button onClick={clearFilters} style={styles.clearBtn}>
            清除筛选
          </button>
        )}
      </div>

      {/* 结果计数 */}
      <div style={styles.resultCount}>
        显示 {filteredSchedules.length} / {totalCount} 个行程
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: 260,
    height: '100vh',
    background: 'rgba(1, 8, 38, 0.92)',
    borderRight: '1px solid rgba(255,255,255,0.08)',
    padding: '20px 16px',
    boxSizing: 'border-box',
    zIndex: 100,
    display: 'flex',
    flexDirection: 'column',
    color: '#fff',
    overflowY: 'auto',
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    background: 'linear-gradient(135deg, #409EFF, #7c3aed)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 10,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  },
  label: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 6,
  },
  userRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userName: {
    fontSize: 13,
    color: '#409EFF',
  },
  navBtn: {
    background: 'rgba(64, 158, 255, 0.15)',
    color: '#409EFF',
    border: '1px solid rgba(64, 158, 255, 0.3)',
    borderRadius: 6,
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: 12,
  },
  loginBtn: {
    width: '100%',
    background: '#409EFF',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '8px 0',
    cursor: 'pointer',
    fontSize: 13,
  },
  checkboxGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    cursor: 'pointer',
    padding: '2px 0',
  },
  checkbox: {
    accentColor: '#409EFF',
    cursor: 'pointer',
  },
  checkboxText: {
    fontSize: 13,
    transition: 'color 0.2s',
  },
  dateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  dateInput: {
    flex: 1,
    background: 'rgba(255,255,255,0.08)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 4,
    padding: '6px 8px',
    fontSize: 12,
    outline: 'none',
    colorScheme: 'dark',
  },
  dateSep: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
  },
  typeFilters: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickFilter: {
    padding: '6px 9px',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 14,
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.7)',
    cursor: 'pointer',
    fontSize: 12,
  },
  quickFilterActive: {
    borderColor: 'rgba(64,158,255,0.65)',
    background: 'rgba(64,158,255,0.22)',
    color: '#fff',
  },
  clearBtn: {
    width: '100%',
    marginTop: 8,
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 6,
    padding: '6px 0',
    cursor: 'pointer',
    fontSize: 12,
  },
  resultCount: {
    marginTop: 'auto',
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
    paddingTop: 16,
    borderTop: '1px solid rgba(255,255,255,0.06)',
  },
};
