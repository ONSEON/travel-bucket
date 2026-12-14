'use client';

import { useState } from 'react';
import Link from 'next/link';
import SpotRating from './SpotRating';

const categoryLabels = {
  ocean: '🌊 바다·휴양',
  nature: '🏔️ 자연·트레킹',
  city: '🏙️ 도시·야경',
  overseas: '✈️ 해외 버킷',
};

export default function SpotCard({
  spot,
  onToggleVisited,
  onChangeRating,
  onRemove,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const catLabel = categoryLabels[spot.category] || spot.category;
  const hasValidImage = Boolean(spot.image) && !imgFailed;

  return (
    <article className={spot.visited ? 'spot-card visited' : 'spot-card'}>
      <div className="spot-media">
        {hasValidImage ? (
          <img
            src={spot.image}
            alt={spot.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className={`spot-fallback ${spot.category}`}>
            <span>{catLabel}</span>
          </div>
        )}

        <span className="media-chip">{catLabel}</span>
        {spot.isEditorPick && <span className="pick-chip">추천 스팟</span>}
        {spot.isCustom && <span className="custom-chip">직접 추가</span>}
      </div>

      <div className="spot-content">
        <div className="spot-location-row">
          <span className="spot-location">📍 {spot.location}</span>
          {spot.bestSeason && <span className="spot-season">{spot.bestSeason}</span>}
        </div>

        <h3 className="spot-title">
          {spot.isCustom ? (
            <span>{spot.title}</span>
          ) : (
            <Link href={`/spots/${spot.id}`}>{spot.title}</Link>
          )}
        </h3>

        <p className="spot-desc">{spot.description}</p>

        <div className="spot-rating-row">
          <SpotRating
            rating={spot.rating}
            onChange={(newRating) => onChangeRating(spot.id, newRating)}
          />
          <span className="rating-text">{spot.rating}.0</span>
        </div>

        <div className="spot-actions">
          <button
            type="button"
            className={spot.visited ? 'visit-btn done' : 'visit-btn wish'}
            onClick={() => onToggleVisited(spot.id)}
          >
            {spot.visited ? '✅ 다녀옴 완료' : '📌 가보고 싶음'}
          </button>
          <button
            type="button"
            className="delete-btn"
            onClick={() => onRemove(spot.id)}
          >
            삭제
          </button>
        </div>
      </div>
    </article>
  );
}
