'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import TravelNotes from './TravelNotes';

const categoryLabels = {
  ocean: '🌊 바다·휴양',
  nature: '🏔️ 자연·트레킹',
  city: '🏙️ 도시·야경',
  overseas: '✈️ 해외 버킷',
};

const STORAGE_KEY = 'my-travel-bucket-v2';

export default function SpotDetailView({ spotId, initialSpot }) {
  const [spot, setSpot] = useState(initialSpot);
  const [checkedStorage, setCheckedStorage] = useState(Boolean(initialSpot));
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const list = JSON.parse(saved);
        const found = list.find((item) => String(item.id) === String(spotId));
        if (found) {
          setSpot(found);
        }
      }
    } catch (err) {
      // Ignore storage read errors
    } finally {
      setCheckedStorage(true);
    }
  }, [spotId]);

  function handleToggleVisited() {
    if (!spot) return;
    const updated = { ...spot, visited: !spot.visited };
    setSpot(updated);

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const list = JSON.parse(saved);
        const nextList = list.map((item) =>
          String(item.id) === String(spotId) ? updated : item
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
      }
    } catch (err) {
      // Ignore storage write errors
    }
  }

  if (!checkedStorage) {
    return <div className="empty-card">🧭 여행지 상세 정보를 불러오는 중...</div>;
  }

  if (!spot) {
    return (
      <div className="detail-card" style={{ textAlign: 'center' }}>
        <h1>🧭 찾을 수 없는 여행지입니다</h1>
        <p className="detail-desc">삭제되었거나 존재하지 않는 여행지 스팟입니다.</p>
        <Link href="/" className="back-link" style={{ marginTop: '16px' }}>
          ← 버킷리스트 홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const stars = '★'.repeat(spot.rating) + '☆'.repeat(5 - spot.rating);
  const catLabel = categoryLabels[spot.category] || spot.category;
  const hasValidImage = Boolean(spot.image) && !imgFailed;

  return (
    <>
      <article className="detail-card">
        <div className="detail-banner">
          {hasValidImage ? (
            <img
              src={spot.image}
              alt={spot.title}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className={`spot-fallback ${spot.category}`} style={{ height: '300px' }}>
              <span>{catLabel}</span>
            </div>
          )}
        </div>

        <div className="detail-header-row">
          <div>
            <div className="detail-badges">
              <span className="media-chip inline">{catLabel}</span>
              <span className="spot-location">📍 {spot.location}</span>
              {spot.bestSeason && (
                <span className="spot-season">🗓️ 추천 시기: {spot.bestSeason}</span>
              )}
              {spot.isCustom && <span className="custom-chip inline">직접 추가한 스팟</span>}
            </div>
            <h1 className="detail-title">{spot.title}</h1>
            <p className="detail-stars">{stars} ({spot.rating}.0)</p>
          </div>

          <button
            type="button"
            className={spot.visited ? 'visit-btn done detail-visit' : 'visit-btn wish detail-visit'}
            onClick={handleToggleVisited}
          >
            {spot.visited ? '✅ 다녀옴 완료' : '📌 가보고 싶음'}
          </button>
        </div>

        <p className="detail-desc">{spot.description}</p>
      </article>

      <TravelNotes spotId={spot.id} initialNotes={spot.initialNotes || []} />
    </>
  );
}
