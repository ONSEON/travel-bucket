'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import SpotCard from './SpotCard';
import SpotForm from './SpotForm';
import { IconSearch, IconDownload, IconUpload, IconRotateCcw } from './Icons';

const categories = [
  { key: 'all', label: 'ALL' },
  { key: 'ocean', label: '바다 · 휴양' },
  { key: 'nature', label: '자연 · 트레킹' },
  { key: 'city', label: '도시 · 야경' },
  { key: 'overseas', label: '해외 버킷' },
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
  const [sortBy, setSortBy] = useState('default');
  const [toastMsg, setToastMsg] = useState('');

  const importInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(spots));
    } catch (err) {
      // Ignore storage quota warning
    }
  }, [spots]);

  function showToast(message) {
    setToastMsg(message);
    window.clearTimeout(window.__travelToastTimer);
    window.__travelToastTimer = window.setTimeout(() => {
      setToastMsg('');
    }, 2600);
  }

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

  function handleAddSpot({
    title,
    location,
    category,
    bestSeason,
    image,
    imageFit,
    imagePosition,
    imageZoom,
    imageRotation,
    description,
  }) {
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
      imageFit: imageFit || 'crop',
      imagePosition: imagePosition || '50% 50%',
      imageZoom: imageZoom || 1,
      imageRotation: imageRotation || 0,
      description,
      initialNotes: [],
    };
    setSpots((prev) => [newSpot, ...prev]);
    showToast(`'${newSpot.title}' 스팟이 아카이브에 추가되었습니다.`);
  }

  function handleRemoveSpot(id) {
    setSpots((prev) => prev.filter((spot) => spot.id !== id));
    showToast('선택한 여행지 스팟을 삭제했습니다.');
  }

  function handleExportJson() {
    const payload = JSON.stringify(spots, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-travel-bucket-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('아카이브 백업 JSON 파일을 내려받았습니다.');
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSpots(parsed);
          showToast(`총 ${parsed.length}개의 여행지 데이터를 불러왔습니다.`);
        } else {
          showToast('올바른 여행지 백업 JSON 형식이 아닙니다.');
        }
      } catch (err) {
        showToast('JSON 파일을 읽는 중 오류가 발생했습니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleResetDefaultSpots() {
    setSpots(initialSpots);
    localStorage.removeItem(STORAGE_KEY);
    setSelectedCategory('all');
    setSearch('');
    setStatusFilter('all');
    setSortBy('default');
    showToast('기본 큐레이션 목록으로 초기화했습니다.');
  }

  // Derived data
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
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'ko');
      return 0;
    });

  return (
    <>
      {toastMsg && (
        <div className="editorial-toast" role="status">
          {toastMsg}
        </div>
      )}

      {/* Stayfolio / Kinfolk Editorial Masthead */}
      <section className="editorial-masthead">
        <div className="masthead-top">
          <div className="masthead-headline">
            <span className="masthead-eyebrow">ISSUE 01 — CURATED JOURNEYS</span>
            <h1>머물고 싶은 풍경과<br />떠나고 싶은 순간의 기록</h1>
          </div>

          <div className="masthead-summary">
            <p className="masthead-desc">
              다녀온 여행지의 여운과 언젠가 마주하고 싶은 버킷리스트 스팟을 한 장의 아카이브로 모읍니다.
            </p>
            <div className="masthead-stats">
              <div className="stat-item">
                <span className="stat-label">TOTAL</span>
                <strong className="stat-val">{spots.length}</strong>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-label">VISITED</span>
                <strong className="stat-val">{visitedSpots.length}</strong>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-label">PROGRESS</span>
                <strong className="stat-val accent">{progressPercent}%</strong>
              </div>
            </div>
            <div className="masthead-progress-line">
              <div className="masthead-progress-bar" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        {mustGoSpots.length > 0 && (
          <div className="editorial-picks-row">
            <span className="picks-label">EDITOR&apos;S 5.0</span>
            <div className="picks-list">
              {mustGoSpots.slice(0, 4).map((s) => (
                <Link key={s.id} href={`/spots/${s.id}`} className="pick-link">
                  {s.title}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <SpotForm onAddSpot={handleAddSpot} />

      {/* Minimal Underline Category Tabs & Search Toolbar */}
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
                <sup className="tab-count">{count}</sup>
              </button>
            );
          })}
        </div>

        <div className="toolbar-row">
          <div className="search-box">
            <div className="search-input-wrap">
              <IconSearch size={15} className="search-icon" />
              <input
                type="text"
                className="search-input with-icon"
                placeholder="여행지, 도시, 국가 검색..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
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
            <option value="all">상태: 전체 ({spots.length})</option>
            <option value="visited">다녀온 곳 ({visitedSpots.length})</option>
            <option value="wish">가보고 싶은 곳 ({spots.length - visitedSpots.length})</option>
          </select>

          <select
            className="status-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">정렬: 등록순</option>
            <option value="rating">정렬: 별점순</option>
            <option value="title">정렬: 가나다순</option>
          </select>
        </div>
      </div>

      <div className="grid-header-meta">
        <span>ARCHIVE LIST ({filteredSpots.length})</span>
        <div className="archive-utility-actions">
          <button
            type="button"
            className="utility-btn"
            onClick={handleExportJson}
            title="JSON 백업 다운로드"
          >
            <IconDownload size={12} />
            <span>JSON 백업</span>
          </button>
          <button
            type="button"
            className="utility-btn"
            onClick={() => importInputRef.current?.click()}
            title="JSON 백업 불러오기"
          >
            <IconUpload size={12} />
            <span>불러오기</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            hidden
          />
          <button
            type="button"
            className="utility-btn"
            onClick={handleResetDefaultSpots}
            title="기본 목록 초기화"
          >
            <IconRotateCcw size={12} />
            <span>기본값 복원</span>
          </button>
        </div>
      </div>

      {filteredSpots.length === 0 ? (
        <div className="empty-card">
          <p>조건에 맞는 여행지가 없습니다. 필터를 초기화하거나 새로운 스팟을 기록해 보세요.</p>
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
