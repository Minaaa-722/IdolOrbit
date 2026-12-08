import React from 'react';
import useStore from '../store/useStore';
import type { Schedule } from '../types.d';

const activityTypes: Record<Schedule['type'], string> = {
  concert: '演唱会',
  fanmeeting: '粉丝见面会',
  event: '公开活动',
  livestream: '线上直播',
};

export default function LocationActivities({ location, onClose }: {
  location: string;
  onClose: () => void;
}) {
  const schedules = useStore((state) => state.schedules);
  const filteredSchedules = useStore((state) => state.filteredSchedules);
  const matchesLocation = (schedule: Schedule) => schedule.type === 'livestream'
    ? schedule.platform === location
    : schedule.city === location || schedule.country === location;
  const activities = filteredSchedules.filter(matchesLocation);

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const groups = [
    {
      title: '未开展',
      items: activities.filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date)),
    },
    {
      title: '已开展',
      items: activities.filter((item) => item.date < today).sort((a, b) => b.date.localeCompare(a.date)),
    },
  ];

  return (
    <aside aria-labelledby="location-activities-title" style={styles.panel}>
      <header style={styles.header}>
        <h2 id="location-activities-title" style={{ margin: 0, fontSize: 20 }}>{location}活动</h2>
        <button type="button" onClick={onClose} style={styles.close}>关闭</button>
      </header>
      <div aria-live="polite">
        {activities.length === 0 ? (
          <p style={styles.secondary}>
            {schedules.some(matchesLocation) ? '当前筛选条件下没有活动。' : '暂无活动记录。'}
          </p>
        ) : groups.map(({ title, items }) => (
          <section key={title}>
            <h3 style={styles.sectionTitle}>{title} · {items.length}</h3>
            {items.length === 0 ? <p style={styles.secondary}>暂无{title}活动。</p> : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {items.map((item) => (
                  <li key={item.id} style={styles.activity}>
                    <div style={styles.secondary}>
                      <time dateTime={item.date}>{item.date}</time> · {item.type === 'livestream' ? item.platform : item.city} · {activityTypes[item.type]}
                    </div>
                    <h4 style={{ margin: '6px 0', fontSize: 15 }}>{item.title}</h4>
                    <div>{item.idolName}{item.groupName && ` · ${item.groupName}`}</div>
                    {item.description && <p style={{ ...styles.secondary, marginBottom: 0 }}>{item.description}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: {
    position: 'absolute',
    zIndex: 101,
    top: 16,
    right: 16,
    boxSizing: 'border-box',
    width: 'min(340px, calc(100% - 32px))',
    maxHeight: 'calc(100% - 32px)',
    overflowY: 'auto',
    padding: 16,
    border: '1px solid #284473',
    borderRadius: 12,
    color: '#eef5ff',
    background: '#08132a',
    overflowWrap: 'anywhere',
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  close: {
    flexShrink: 0,
    padding: '5px 10px',
    border: '1px solid #355889',
    borderRadius: 6,
    background: '#142849',
    color: '#eef5ff',
    cursor: 'pointer',
  },
  sectionTitle: { fontSize: 14, margin: '18px 0 8px', color: '#8fc5ff' },
  activity: { padding: 12, marginBottom: 8, borderRadius: 8, background: '#102141', fontSize: 14 },
  secondary: { color: '#b8c9e5', fontSize: 13, lineHeight: 1.5 },
};
