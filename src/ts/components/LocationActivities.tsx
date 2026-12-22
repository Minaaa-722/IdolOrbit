import React, { useState } from 'react';
import mapLocations from '../world/Data';
import useStore from '../store/useStore';
import useFavorites from '../store/useFavorites';
import type { Schedule } from '../types.d';

const mapLocationNames = mapLocations.flatMap(({ startArray, endArray }) =>
  [startArray.name, ...endArray.map(({ name }) => name)]
);

const activityTypes: Record<Schedule['type'], string> = {
  concert: '演唱会',
  fanmeeting: '粉丝见面会',
  event: '公开活动',
  livestream: '线上直播',
};

export default function LocationActivities({ location, onLocationSelect, onClose }: {
  location: string | null;
  onLocationSelect: (name: string) => void;
  onClose: () => void;
}) {
  const [locationQuery, setLocationQuery] = useState('');
  const schedules = useStore((state) => state.schedules);
  const filteredSchedules = useStore((state) => state.filteredSchedules);
  const selectedIdols = useStore((state) => state.selectedIdols);
  const selectedTypes = useStore((state) => state.selectedTypes);
  const dateRange = useStore((state) => state.dateRange);
  const { favorites, toggleFavorite } = useFavorites();
  const favoriteIds = new Set(favorites.map(({ id }) => id));
  const query = locationQuery.trim().toLowerCase();
  const locationNames = new Set([
    ...mapLocationNames,
    ...schedules.flatMap((item) => item.type === 'livestream' ? [item.platform] : [item.city, item.country]),
  ]);
  const matchingLocations = query
    ? [...locationNames].filter((name) => name.toLowerCase().includes(query))
    : [];
  const exactMatch = matchingLocations.find((name) => name.toLowerCase() === query);
  const selectLocation = (name: string) => {
    onLocationSelect(name);
    setLocationQuery('');
  };
  const matchesLocation = (schedule: Schedule) => location === null || (
    schedule.type === 'livestream'
      ? schedule.platform === location
      : schedule.city === location || schedule.country === location
  );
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
  const nextActivity = activities
    .filter((item) => item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const latestActivity = nextActivity ?? activities
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const activeFilters = [
    ...(selectedIdols.length ? ['艺人'] : []),
    ...(dateRange ? ['日期'] : []),
    ...(selectedTypes.length ? ['类型'] : []),
  ];

  return (
    <aside aria-label="地点搜索和活动" style={styles.panel}>
      <form style={styles.searchForm} onSubmit={(event) => {
        event.preventDefault();
        const match = exactMatch ?? matchingLocations[0];
        if (match) selectLocation(match);
      }}>
        <label htmlFor="location-search" style={styles.searchLabel}>搜索地点</label>
        <input
          id="location-search"
          type="search"
          value={locationQuery}
          onChange={(event) => setLocationQuery(event.target.value)}
          placeholder="输入城市、国家或线上平台"
          style={styles.locationSearch}
        />
        {matchingLocations.length > 0 && (
          <ul style={styles.locationResults}>
            {matchingLocations.map((name) => (
              <li key={name}>
                <button type="button" style={styles.locationResult} onClick={() => selectLocation(name)}>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
        {query && matchingLocations.length === 0 && <p role="status" style={styles.secondary}>未找到匹配地点</p>}
      </form>
      <header style={styles.header}>
        <h2 id="location-activities-title" style={{ margin: 0, fontSize: 20 }}>
          {location ? `${location}活动` : '活动行程'}
        </h2>
        {location && <button type="button" onClick={onClose} style={styles.close}>清除地点</button>}
      </header>
      {location && (
        <p style={styles.locationSummary}>
          当前地点 · {activities.length} 场活动
          {latestActivity && ` · ${nextActivity ? '最近' : '最近已结束'} ${latestActivity.date}`}
        </p>
      )}
      {activeFilters.length > 0 && (
        <p style={styles.filterSummary} role="status">
          已应用筛选：{activeFilters.join('、')}
        </p>
      )}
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
                    <button
                      type="button"
                      aria-label={`收藏 ${item.title}`}
                      aria-pressed={favoriteIds.has(item.id)}
                      title={favoriteIds.has(item.id) ? '取消收藏' : '收藏'}
                      onClick={() => toggleFavorite(item)}
                      style={{
                        ...styles.favoriteButton,
                        color: favoriteIds.has(item.id) ? '#ffcf66' : '#b8c9e5',
                      }}
                    >
                      <span aria-hidden="true">{favoriteIds.has(item.id) ? '★' : '☆'}</span>
                    </button>
                    <div style={styles.secondary}>
                      <time dateTime={item.date}>{item.date}</time> · {item.type === 'livestream' ? item.platform : item.city} · {activityTypes[item.type]}
                    </div>
                    <h4 style={{ margin: '6px 0', fontSize: 15 }}>{item.title}</h4>
                    <div>{item.idolName}{item.groupName && ` · ${item.groupName}`}</div>
                    {item.description && <p style={{ ...styles.secondary, marginBottom: 0 }}>{item.description}</p>}
                    <button
                      type="button"
                      onClick={() => selectLocation(item.type === 'livestream' ? item.platform : item.city)}
                      style={styles.focusButton}
                    >
                      {item.type === 'livestream' ? '查看该平台活动' : '定位到地图'}
                    </button>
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
  locationSearch: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    marginTop: 8,
    padding: '8px 10px',
    border: '1px solid #355889',
    borderRadius: 6,
    background: '#101b3d',
    color: '#fff',
  },
  locationResults: {
    listStyle: 'none',
    padding: 0,
    margin: '6px 0 0',
    maxHeight: 150,
    overflowY: 'auto',
  },
  locationResult: {
    width: '100%',
    padding: '7px 10px',
    textAlign: 'left',
    border: '1px solid #284473',
    borderRadius: 4,
    background: '#142849',
    color: '#eef5ff',
    cursor: 'pointer',
  },
  searchForm: { marginBottom: 12 },
  searchLabel: { fontSize: 14, fontWeight: 600 },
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
  activity: { position: 'relative', padding: '12px 44px 12px 12px', marginBottom: 8, borderRadius: 8, background: '#102141', fontSize: 14 },
  favoriteButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 32,
    height: 32,
    border: 0,
    borderRadius: 4,
    background: 'transparent',
    fontSize: 23,
    lineHeight: 1,
    cursor: 'pointer',
  },
  secondary: { color: '#b8c9e5', fontSize: 13, lineHeight: 1.5 },
  locationSummary: { margin: '8px 0 0', color: '#8fc5ff', fontSize: 12 },
  filterSummary: { margin: '6px 0 0', color: '#b8c9e5', fontSize: 12 },
  focusButton: {
    marginTop: 10,
    padding: '5px 9px',
    border: '1px solid #355889',
    borderRadius: 5,
    background: '#142849',
    color: '#c5ddff',
    cursor: 'pointer',
    fontSize: 12,
  },
};
