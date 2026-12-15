'use client';

import { useState } from 'react';
import Link from 'next/link';
import SpotRating from './SpotRating';
import {
  IconCheck,
  IconBookmark,
  IconTrash,
} from './Icons';

const categoryLabels = {
  ocean: 'OCEAN · 바다·휴양',
  nature: 'NATURE · 자연·트레킹',
  city: 'CITY · 도시·야경',
  overseas: 'WORLD · 해외 버킷',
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
  const isContain = spot.imageFit === 'contain';
  const pos = spot.imagePosition || '50% 50%';
  const zoom = spot.imageZoom || 1;
  const rotation = spot.imageRotation || 0;

  const transforms = [];
  if (!isContain && zoom > 1) transforms.push(`scale(${zoom})`);
  if (rotation !== 0) transforms.push(`rotate(${rotation}deg)`);
  const computedTransform = transforms.length > 0 ? transforms.join(' ') : undefined;

  return (
    <article className={spot.visited ? 'spot-card visited' : 'spot-card'}>
      <Link
        href={`/spots/${spot.id}`}
        className={isContain ? 'spot-media contain-bg' : 'spot-media'}
      >
        {hasValidImage ? (
          <>
            {isContain && (
              <img
                src={spot.image}
                alt=""
                aria-hidden="true"
                className="contain-blur-backdrop"
              />
            )}
            <img
              src={spot.image}
              alt={spot.title}
              className={isContain ? 'card-main-img contain-centered' : 'card-main-img'}
              onError={() => setImgFailed(true)}
              style={
                isContain
                  ? { transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined }
                  : {
                      objectFit: 'cover',
                      objectPosition: pos,
                      transform: computedTransform,
                      transformOrigin: pos,
                    }
              }
            />
          </>
        ) : (
          <div className={`spot-fallback ${spot.category}`}>
            <span>{catLabel}</span>
          </div>
        )}

        {spot.visited && <span className="visited-ribbon">VISITED</span>}
        {spot.isEditorPick && !spot.visited && <span className="pick-chip">PICK</span>}
        {spot.isCustom && <span className="custom-chip">MY SPOT</span>}
      </Link>

      <div className="spot-content">
        <div className="spot-meta-top">
          <span className="spot-cat-text">{catLabel}</span>
          {spot.bestSeason && <span className="spot-season-text">{spot.bestSeason}</span>}
        </div>

        <h3 className="spot-title">
          <Link href={`/spots/${spot.id}`}>{spot.title}</Link>
        </h3>

        <p className="spot-location-line">{spot.location}</p>

        <p className="spot-desc">{spot.description}</p>

        <div className="spot-footer-bar">
          <div className="spot-rating-wrap">
            <SpotRating
              rating={spot.rating}
              onChange={(newRating) => onChangeRating(spot.id, newRating)}
            />
            <span className="rating-num">{spot.rating}.0</span>
          </div>

          <div className="spot-actions">
            <button
              type="button"
              className={spot.visited ? 'visit-btn done' : 'visit-btn wish'}
              onClick={() => onToggleVisited(spot.id)}
            >
              {spot.visited ? (
                <>
                  <IconCheck size={13} />
                  <span>다녀옴</span>
                </>
              ) : (
                <>
                  <IconBookmark size={13} />
                  <span>버킷리스트</span>
                </>
              )}
            </button>
            <button
              type="button"
              className="delete-btn"
              aria-label="삭제"
              onClick={() => onRemove(spot.id)}
            >
              <IconTrash size={13} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
