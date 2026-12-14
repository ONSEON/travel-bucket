'use client';

import { useState, useEffect } from 'react';
import SpotCard from './SpotCard';
import SpotForm from './SpotForm';

const categories = [
  { key: 'all', label: '🧭 전체 스팟' },
  { key: 'ocean', label: '🌊 바다·휴양' },
  { key: 'nature', label: '🏔️ 자연·트레킹' },
  { key: 'city', label: '🏙️ 도시·야경' },
  { key: 'overseas', label: '✈️ 해외 버킷' },
];

const defaultPhotosByCategory = {
  ocean: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Seongsan_Ilchulbong_2015.jpg/960px-Seongsan_Ilchulbong_2015.jpg',
  nature: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Jungfrau_and_Interlaken.jpg/960px-Jungfrau_and_Interlaken.jpg',
  city: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Gwangan_Bridge_at_night.jpg/960px-Gwangan_Bridge_at_night.jpg',
  overseas: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/960px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg',
};

const STORAGE_KEY = 'my-travel-bucket-v1';

export default function TravelArchive({ initialSpots }) {
  const [spots, setSpots] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialSpots;
  });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'visited' | 'wish'

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(spots));
    } catch (err) {
      // Ignore quota exceeded if a very large photo is uploaded
    }
  }, [spots]);

  function handleToggleVisited(id) {
    setSpots((prev) =>
      prev.map((spot) =>
        spot.id === id ? { ...spot, visited: !spot.visited } : spot
      )
    );
  }

  function handleChangeRating(id, rating) {
    setSpots((prev) =>
      prev.map((spot) =>
        spot.id === id ? { ...spot, rating } : spot
      )
    );
  }

  function handleAddSpot({ title, location, category, bestSeason, image, description }) {
    const newSpot = {
      id: Date.now(),
      category,
      title,
      location,
      bestSeason,
      rating: 5,
      visited: false,
      isEditorPick: false,
      isCustom: true,
      image: image || defaultPhotosByCategory[category] || defaultPhotosByCategory.ocean,
      description,
      initialNotes: [],
    };
    setSpots((prev) => [newSpot, ...prev]);
  }

  function handleRemoveSpot(id) {
    setSpots((prev) => prev.filter((spot) => spot.id !== id));
  }

  // Derived data (파생 데이터)
  const visitedSpots = spots.filter((s) => s.visited);
  const progressPercent =
    spots.length === 0 ? 0 : Math.round((visitedSpots.length / spots.length) * 100);
  const mustGoSpots = spots.filter((s) => s.rating === 5);

  const filteredSpots = spots
    .filter((spot) => selectedCategory === 'all' || spot.category === selectedCategory)
    .filter((spot) => {
      if (statusFilter === 'visited') return spot.visited;
      if (statusFilter === 'wish') return !spot.visited;
      return true;
    })
    .filter((spot) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        spot.title.toLowerCase().includes(q) ||
        spot.location.toLowerCase().includes(q) ||
        spot.description.toLowerCase().includes(q)
      );
    });

  return (
    <>
      <div className="stats">
        <div className="stat">전체 버킷 <b>{spots.length}</b>곳</div>
        <div className="stat">다녀온 곳 <b>{visitedSpots.length}</b>곳</div>
        <div className="stat">버킷 달성률 <b>{progressPercent}</b>%</div>
      </div>

      <div className="bar">
        <div style={{ width: `${progressPercent}%` }} />
      </div>

      {mustGoSpots.length > 0 && (
        <p className="notice">
          ✨ 5점 인생 여행지: {mustGoSpots.slice(0, 3).map((s) => s.title).join(' · ')}
        </p>
      )}

      <SpotForm onAddSpot={handleAddSpot} />

      <section className="archive-shell">
        <div className="toolbar-row">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 여행지 이름, 도시, 국가, 키워드로 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setSearch('')}
              >
                초기화
              </button>
            )}
          </div>

          <select
            className="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">전체 상태 보기</option>
            <option value="visited">✅ 다녀온 곳만</option>
            <option value="wish">📌 가보고 싶은 곳만</option>
          </select>
        </div>

        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={selectedCategory === cat.key ? 'tab active' : 'tab'}
              onClick={() => setSelectedCategory(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <p className="result-count">
          검색·필터 결과: <b>{filteredSpots.length}</b>곳
        </p>

        {filteredSpots.length === 0 ? (
          <p className="empty">조건에 맞는 여행지가 없습니다. 새로운 스팟을 추가해 보세요!</p>
        ) : (
          <div className="spot-grid">
            {filteredSpots.map((spot) => (
              <SpotCard
                key={spot.id}
                spot={spot}
                onToggleVisited={handleToggleVisited}
                onChangeRating={handleChangeRating}
                onRemove={handleRemoveSpot}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
