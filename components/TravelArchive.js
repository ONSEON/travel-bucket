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
  ocean: '/images/spots/jeju.svg',
  nature: '/images/spots/swiss.svg',
  city: '/images/spots/busan.svg',
  overseas: '/images/spots/paris.svg',
};

const STORAGE_KEY = 'my-travel-bucket-v2';

export default function TravelArchive({ initialSpots }) {
  const [spots, setSpots] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialSpots;
  });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(spots));
    } catch (err) {
      // Ignore storage quota warning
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
      {/* Travel Editorial Hero Section */}
      <section className="travel-hero">
        <div className="hero-overlay">
          <span className="hero-kicker">CURATED TRAVEL BUCKET LIST</span>
          <h1>떠나고 싶은 순간을 기록하는 나만의 여행 아카이브</h1>
          <p>다녀온 인생 여행지와 꼭 가보고 싶은 버킷리스트 스팟을 사진과 함께 모아보세요.</p>

          <div className="hero-metrics">
            <div className="metric-box">
              <span>전체 버킷</span>
              <b>{spots.length}곳</b>
            </div>
            <div className="metric-box">
              <span>다녀온 곳</span>
              <b>{visitedSpots.length}곳</b>
            </div>
            <div className="metric-box">
              <span>버킷 달성률</span>
              <b>{progressPercent}%</b>
            </div>
          </div>

          <div className="hero-progress-track">
            <div className="hero-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </section>

      {mustGoSpots.length > 0 && (
        <div className="highlight-strip">
          <span className="highlight-tag">✨ 5.0 인생 스팟</span>
          <span className="highlight-names">
            {mustGoSpots.slice(0, 3).map((s) => s.title).join('  ·  ')}
          </span>
        </div>
      )}

      <SpotForm onAddSpot={handleAddSpot} />

      {/* Category Filter Pills & Search */}
      <div className="explore-bar">
        <div className="tabs">
          {categories.map((cat) => {
            const count =
              cat.key === 'all'
                ? spots.length
                : spots.filter((s) => s.category === cat.key).length;
            return (
              <button
                key={cat.key}
                type="button"
                className={selectedCategory === cat.key ? 'tab active' : 'tab'}
                onClick={() => setSelectedCategory(cat.key)}
              >
                <span>{cat.label}</span>
                <span className="tab-badge">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="toolbar-row">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="🔍 여행지 이름, 도시, 국가, 키워드 검색..."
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
            <option value="all">전체 상태 ({spots.length})</option>
            <option value="visited">✅ 다녀온 곳 ({visitedSpots.length})</option>
            <option value="wish">📌 가보고 싶은 곳 ({spots.length - visitedSpots.length})</option>
          </select>
        </div>
      </div>

      <p className="result-count">
        총 <b>{filteredSpots.length}</b>개의 여행지 스팟
      </p>

      {filteredSpots.length === 0 ? (
        <div className="empty-card">
          <p>조건에 맞는 여행지가 없습니다. 새로운 스팟을 추가해 보세요!</p>
        </div>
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
    </>
  );
}
