'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import TravelNotes from './TravelNotes';
import {
  IconMapPin,
  IconCalendar,
  IconCrop,
  IconMaximize,
  IconEdit,
  IconCheck,
  IconBookmark,
} from './Icons';
import TransformControls, { snapAngle90 } from './TransformControls';

const categoryLabels = {
  ocean: 'OCEAN · 바다·휴양',
  nature: 'NATURE · 자연·트레킹',
  city: 'CITY · 도시·야경',
  overseas: 'WORLD · 해외 버킷',
};

const STORAGE_KEY = 'my-travel-bucket-v2';

export default function SpotDetailView({ spotId, initialSpot }) {
  const [spot, setSpot] = useState(initialSpot);
  const [checkedStorage, setCheckedStorage] = useState(Boolean(initialSpot));
  const [imgFailed, setImgFailed] = useState(false);

  // Live photo framing editor on detail page
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [fitMode, setFitMode] = useState('crop');
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isRotatingHandle, setIsRotatingHandle] = useState(false);

  // Inline spot info editor
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editSeason, setEditSeason] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const draggingRef = useRef(false);
  const rotatingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0, fx: 50, fy: 50 });
  const bannerRef = useRef(null);

  useEffect(() => {
    let target = initialSpot;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const list = JSON.parse(saved);
        const found = list.find((item) => String(item.id) === String(spotId));
        if (found) {
          target = found;
          setSpot(found);
        }
      }
    } catch (err) {
      // Ignore storage read errors
    } finally {
      if (target) {
        setFitMode(target.imageFit || 'crop');
        const parts = (target.imagePosition || '50% 50%').split(' ');
        setFocalX(parseInt(parts[0], 10) || 50);
        setFocalY(parseInt(parts[1], 10) || 50);
        setZoom(target.imageZoom || 1);
        setRotation(target.imageRotation || 0);
      }
      setCheckedStorage(true);
    }
  }, [spotId, initialSpot]);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el || !isEditingPhoto) return undefined;

    function onNativeWheel(e) {
      if (fitMode !== 'crop') return;
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      setZoom((prev) => Number(Math.max(1, Math.min(2.5, prev + delta)).toFixed(2)));
    }

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onNativeWheel);
    };
  }, [isEditingPhoto, fitMode]);

  function persistSpotUpdate(updatedSpot) {
    setSpot(updatedSpot);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const list = JSON.parse(saved);
        const exists = list.some((item) => String(item.id) === String(spotId));
        const nextList = exists
          ? list.map((item) => (String(item.id) === String(spotId) ? updatedSpot : item))
          : [updatedSpot, ...list];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
      }
    } catch (err) {
      // Ignore storage write errors
    }
  }

  function handleToggleVisited() {
    if (!spot) return;
    persistSpotUpdate({ ...spot, visited: !spot.visited });
  }

  function handleSaveFraming() {
    if (!spot) return;
    persistSpotUpdate({
      ...spot,
      imageFit: fitMode,
      imagePosition: fitMode === 'contain' ? '50% 50%' : `${focalX}% ${focalY}%`,
      imageZoom: fitMode === 'contain' ? 1 : zoom,
      imageRotation: rotation,
    });
    setIsEditingPhoto(false);
  }

  function startEditingInfo() {
    if (!spot) return;
    setEditTitle(spot.title);
    setEditLocation(spot.location);
    setEditSeason(spot.bestSeason || '');
    setEditDesc(spot.description || '');
    setIsEditingInfo(true);
  }

  function handleSaveInfo(e) {
    e.preventDefault();
    if (!spot || !editTitle.trim()) return;
    persistSpotUpdate({
      ...spot,
      title: editTitle.trim(),
      location: editLocation.trim() || spot.location,
      bestSeason: editSeason.trim() || '사계절 추천',
      description: editDesc.trim() || spot.description,
    });
    setIsEditingInfo(false);
  }

  function handlePointerDown(e) {
    if (!isEditingPhoto || fitMode !== 'crop' || rotatingRef.current) return;
    draggingRef.current = true;
    startPosRef.current = { x: e.clientX, y: e.clientY, fx: focalX, fy: focalY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!draggingRef.current || !isEditingPhoto || fitMode !== 'crop' || rotatingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - startPosRef.current.x) / rect.width) * 100;
    const dy = ((e.clientY - startPosRef.current.y) / rect.height) * 100;
    setFocalX(Math.max(0, Math.min(100, Math.round(startPosRef.current.fx - dx))));
    setFocalY(Math.max(0, Math.min(100, Math.round(startPosRef.current.fy - dy))));
  }

  function handlePointerUp() {
    draggingRef.current = false;
  }

  function handleRotateKnobDown(e) {
    e.stopPropagation();
    rotatingRef.current = true;
    setIsRotatingHandle(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleRotateKnobMove(e) {
    if (!rotatingRef.current || !bannerRef.current) return;
    e.stopPropagation();
    const rect = bannerRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
    let deg = Math.round((rad * 180) / Math.PI + 90);
    if (deg > 180) deg -= 360;
    if (deg < -180) deg += 360;
    const finalDeg = e.shiftKey ? Math.round(deg / 15) * 15 : snapAngle90(deg, 5);
    setRotation(Math.max(-180, Math.min(180, finalDeg)));
  }

  function handleRotateKnobUp(e) {
    e.stopPropagation();
    rotatingRef.current = false;
    setIsRotatingHandle(false);
  }

  if (!checkedStorage) {
    return <div className="empty-card">여행지 상세 정보를 불러오는 중...</div>;
  }

  if (!spot) {
    return (
      <div className="detail-card" style={{ textAlign: 'center' }}>
        <h1>찾을 수 없는 여행지입니다</h1>
        <p className="detail-desc">삭제되었거나 존재하지 않는 여행지 스팟입니다.</p>
        <Link href="/" className="back-link" style={{ marginTop: '16px' }}>
          ← 아카이브로 돌아가기
        </Link>
      </div>
    );
  }

  const stars = '★'.repeat(spot.rating) + '☆'.repeat(5 - spot.rating);
  const catLabel = categoryLabels[spot.category] || spot.category;
  const hasValidImage = Boolean(spot.image) && !imgFailed;

  const activeFit = isEditingPhoto ? fitMode : (spot.imageFit || 'crop');
  const isContain = activeFit === 'contain';
  const activePos = isEditingPhoto ? `${focalX}% ${focalY}%` : (spot.imagePosition || '50% 50%');
  const activeZoom = isEditingPhoto ? zoom : (spot.imageZoom || 1);
  const activeRot = isEditingPhoto ? rotation : (spot.imageRotation || 0);

  const transforms = [];
  if (!isContain && activeZoom > 1) transforms.push(`scale(${activeZoom})`);
  if (activeRot !== 0) transforms.push(`rotate(${activeRot}deg)`);
  const computedTransform = transforms.length > 0 ? transforms.join(' ') : undefined;
  const isSnapped90 = [-180, -90, 0, 90, 180].includes(activeRot) && activeRot !== 0;

  return (
    <>
      <article className="detail-card">
        <div
          ref={bannerRef}
          className={`detail-banner ${isContain ? 'contain-bg' : ''} ${isEditingPhoto && !isContain ? 'draggable-banner' : ''} ${isEditingPhoto && isSnapped90 ? 'snapped-90' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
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
                draggable={false}
                className={isContain ? 'detail-main-img contain-centered' : 'detail-main-img'}
                onError={() => setImgFailed(true)}
                style={
                  isContain
                    ? { transform: activeRot !== 0 ? `rotate(${activeRot}deg)` : undefined }
                    : {
                        objectFit: 'cover',
                        objectPosition: activePos,
                        transform: computedTransform,
                        transformOrigin: activePos,
                      }
                }
              />
              {isEditingPhoto && !isContain && (
                <div className="rule-of-thirds-grid" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              )}
              {isEditingPhoto && (
                <button
                  type="button"
                  className={isRotatingHandle ? 'ps-rotate-knob active' : 'ps-rotate-knob'}
                  onPointerDown={handleRotateKnobDown}
                  onPointerMove={handleRotateKnobMove}
                  onPointerUp={handleRotateKnobUp}
                  onPointerCancel={handleRotateKnobUp}
                  title="좌우로 드래그하여 자유 회전 (90° 자석 스냅)"
                >
                  ↻ {rotation}°
                </button>
              )}
              {isEditingPhoto && isRotatingHandle && (
                <div className="ps-angle-hud">
                  {rotation}° {isSnapped90 ? '· 90° 직각 고정' : ''}
                </div>
              )}
              {!isEditingPhoto ? (
                <button
                  type="button"
                  className="banner-edit-trigger"
                  onClick={() => setIsEditingPhoto(true)}
                >
                  <IconCrop size={13} />
                  <span>사진 구도 · 비율 조절</span>
                </button>
              ) : (
                <span className="banner-drag-hint">
                  {isContain
                    ? '원본 비율 전체 보기 · 상단 핸들이나 수치 입력으로 자유 회전'
                    : '드래그 이동 · 휠 줌 · 상단 회전 핸들 및 수치 직접 입력'}
                </span>
              )}
            </>
          ) : (
            <div className={`spot-fallback ${spot.category}`} style={{ height: '300px' }}>
              <span>{catLabel}</span>
            </div>
          )}
        </div>

        {isEditingPhoto && hasValidImage && (
          <div className="detail-crop-bar">
            <div className="fit-mode-group">
              <button
                type="button"
                className={fitMode === 'crop' ? 'mode-pill active' : 'mode-pill'}
                onClick={() => setFitMode('crop')}
              >
                <IconCrop size={13} />
                <span>영역 위치 지정</span>
              </button>
              <button
                type="button"
                className={fitMode === 'contain' ? 'mode-pill active' : 'mode-pill'}
                onClick={() => setFitMode('contain')}
              >
                <IconMaximize size={13} />
                <span>원본 전체 보기</span>
              </button>
            </div>

            <TransformControls
              fitMode={fitMode}
              focalX={focalX}
              focalY={focalY}
              zoom={zoom}
              rotation={rotation}
              onChangeFocalX={setFocalX}
              onChangeFocalY={setFocalY}
              onChangeZoom={setZoom}
              onChangeRotation={setRotation}
              onReset={() => {
                setFitMode('crop');
                setFocalX(50);
                setFocalY(50);
                setZoom(1);
                setRotation(0);
              }}
            />

            <div className="detail-crop-actions">
              <button
                type="button"
                className="reset-crop-btn"
                onClick={() => setIsEditingPhoto(false)}
              >
                취소
              </button>
              <button
                type="button"
                className="save-spot-btn"
                onClick={handleSaveFraming}
              >
                구도 저장
              </button>
            </div>
          </div>
        )}

        {isEditingInfo ? (
          <form className="detail-info-edit-form" onSubmit={handleSaveInfo}>
            <div className="detail-edit-grid">
              <input
                type="text"
                className="field-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="여행지 제목"
              />
              <input
                type="text"
                className="field-input"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="도시 · 국가"
              />
              <input
                type="text"
                className="field-input"
                value={editSeason}
                onChange={(e) => setEditSeason(e.target.value)}
                placeholder="추천 시기"
              />
            </div>
            <textarea
              className="field-input detail-edit-textarea"
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="여행지 설명 및 버킷리스트 메모"
            />
            <div className="detail-crop-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="reset-crop-btn"
                onClick={() => setIsEditingInfo(false)}
              >
                취소
              </button>
              <button type="submit" className="save-spot-btn">
                내용 저장
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="detail-header-row">
              <div>
                <div className="detail-badges">
                  <span className="media-chip inline">{catLabel}</span>
                  <span className="spot-location">
                    <IconMapPin size={13} />
                    <span>{spot.location}</span>
                  </span>
                  {spot.bestSeason && (
                    <span className="spot-season">
                      <IconCalendar size={12} />
                      <span>{spot.bestSeason}</span>
                    </span>
                  )}
                  {spot.isCustom && <span className="custom-chip inline">MY SPOT</span>}
                </div>
                <h1 className="detail-title">{spot.title}</h1>
                <p className="detail-stars">{stars} ({spot.rating}.0)</p>
              </div>

              <div className="detail-header-actions">
                <button
                  type="button"
                  className="reset-crop-btn icon-inline-btn"
                  onClick={startEditingInfo}
                >
                  <IconEdit size={13} />
                  <span>내용 수정</span>
                </button>
                <button
                  type="button"
                  className={spot.visited ? 'visit-btn done detail-visit' : 'visit-btn wish detail-visit'}
                  onClick={handleToggleVisited}
                >
                  {spot.visited ? (
                    <>
                      <IconCheck size={13} />
                      <span>다녀옴 완료</span>
                    </>
                  ) : (
                    <>
                      <IconBookmark size={13} />
                      <span>버킷리스트</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="detail-desc">{spot.description}</p>
          </>
        )}
      </article>

      <TravelNotes spotId={spot.id} initialNotes={spot.initialNotes || []} />
    </>
  );
}
