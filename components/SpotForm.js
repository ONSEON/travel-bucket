'use client';

import { useState, useRef, useEffect } from 'react';
import {
  IconCamera,
  IconCrop,
  IconMaximize,
  IconPlus,
  IconX,
} from './Icons';
import TransformControls, { snapAngle90 } from './TransformControls';

const categoryOptions = [
  { value: 'ocean', label: '바다 · 휴양' },
  { value: 'nature', label: '자연 · 트레킹' },
  { value: 'city', label: '도시 · 야경' },
  { value: 'overseas', label: '해외 버킷' },
];

const quickSeasonChips = ['봄 · 벚꽃철', '여름 · 휴가시즌', '가을 · 단풍철', '겨울 · 설경/야경', '사계절 추천'];

export default function SpotForm({ onAddSpot }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('ocean');
  const [bestSeason, setBestSeason] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState('');
  const [description, setDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewBroken, setPreviewBroken] = useState(false);

  // Focal point, zoom, rotation & display mode controls
  const [fitMode, setFitMode] = useState('crop'); // 'crop' | 'contain'
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [isRotatingHandle, setIsRotatingHandle] = useState(false);

  const draggingRef = useRef(false);
  const rotatingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0, fx: 50, fy: 50 });
  const stageRef = useRef(null);

  const previewSrc = uploadedPreview || imageUrl.trim();
  const isContain = fitMode === 'contain';

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !previewSrc) return undefined;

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
  }, [previewSrc, fitMode, isOpen]);

  function resetCropControls() {
    setFitMode('crop');
    setFocalX(50);
    setFocalY(50);
    setZoom(1);
    setRotation(0);
    setPreviewBroken(false);
  }

  function processImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      setErrorMsg('이미지 파일(JPG, PNG, WEBP 등)만 업로드할 수 있습니다.');
      return;
    }
    setErrorMsg('');
    setPreviewBroken(false);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const isPng = file.type === 'image/png';
        const compressed = isPng
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', 0.92);
        setUploadedPreview(compressed);
        setImageUrl('');
        resetCropControls();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  }

  function handlePaste(e) {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i += 1) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          processImageFile(file);
          break;
        }
      }
    }
  }

  function handlePointerDown(e) {
    if (fitMode !== 'crop' || rotatingRef.current) return;
    draggingRef.current = true;
    startPosRef.current = {
      x: e.clientX,
      y: e.clientY,
      fx: focalX,
      fy: focalY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!draggingRef.current || fitMode !== 'crop' || rotatingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - startPosRef.current.x) / rect.width) * 100;
    const dy = ((e.clientY - startPosRef.current.y) / rect.height) * 100;

    const nextX = Math.max(0, Math.min(100, Math.round(startPosRef.current.fx - dx)));
    const nextY = Math.max(0, Math.min(100, Math.round(startPosRef.current.fy - dy)));
    setFocalX(nextX);
    setFocalY(nextY);
  }

  function handlePointerUp() {
    draggingRef.current = false;
  }

  // Photoshop Free-Transform style direct rotation knob drag
  function handleRotateKnobDown(e) {
    e.stopPropagation();
    rotatingRef.current = true;
    setIsRotatingHandle(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleRotateKnobMove(e) {
    if (!rotatingRef.current || !stageRef.current) return;
    e.stopPropagation();
    const rect = stageRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(e.clientY - cy, e.clientX - cx);
    // Top center is -90deg in atan2, so add 90deg to make top = 0deg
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

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('여행지 또는 스팟 이름을 입력해 주세요.');
      return;
    }

    const finalImage = uploadedPreview || imageUrl.trim();

    onAddSpot({
      title: title.trim(),
      location: location.trim() || '국내 · 추천 스팟',
      category,
      bestSeason: bestSeason.trim() || '사계절 추천',
      image: finalImage,
      imageFit: fitMode,
      imagePosition: fitMode === 'contain' ? '50% 50%' : `${focalX}% ${focalY}%`,
      imageZoom: fitMode === 'contain' ? 1 : zoom,
      imageRotation: rotation,
      description:
        description.trim() ||
        `${location.trim() || '이곳'}에서 꼭 경험해 보고 싶은 나만의 여행 버킷리스트 스팟입니다.`,
    });

    setTitle('');
    setLocation('');
    setCategory('ocean');
    setBestSeason('');
    setImageUrl('');
    setUploadedPreview('');
    setDescription('');
    setErrorMsg('');
    resetCropControls();
    setIsOpen(false);
  }

  const transforms = [];
  if (!isContain && zoom > 1) transforms.push(`scale(${zoom})`);
  if (rotation !== 0) transforms.push(`rotate(${rotation}deg)`);
  const computedTransform = transforms.length > 0 ? transforms.join(' ') : 'none';
  const isSnapped90 = [-180, -90, 0, 90, 180].includes(rotation) && rotation !== 0;

  return (
    <div className="form-drawer" onPaste={handlePaste}>
      <div className="form-drawer-head">
        <div>
          <span className="drawer-eyebrow">NEW ENTRY</span>
          <span className="drawer-title">새로운 여행지 스팟 기록</span>
          <span className="drawer-sub">파일 선택 · 드래그 · Ctrl+V 붙여넣기 후 상하·좌우·확대·회전 값을 직접 입력하거나 조절하세요.</span>
        </div>
        <button
          type="button"
          className={isOpen ? 'toggle-form-btn active' : 'toggle-form-btn'}
          onClick={() => {
            setIsOpen((prev) => !prev);
            setErrorMsg('');
          }}
        >
          {isOpen ? (
            <>
              <IconX size={14} />
              <span>닫기</span>
            </>
          ) : (
            <>
              <IconPlus size={14} />
              <span>스팟 추가</span>
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <form className="spot-form" onSubmit={handleSubmit}>
          <div className="form-grid-top">
            <div className="input-group">
              <label className="field-label">여행지 · 스팟 이름 *</label>
              <input
                type="text"
                className="field-input"
                placeholder="예: 제주 섭지코지 해안길"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
              />
            </div>
            <div className="input-group">
              <label className="field-label">도시 · 국가</label>
              <input
                type="text"
                className="field-input"
                placeholder="예: 일본 교토, 제주 서귀포"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="field-label">카테고리</label>
              <select
                className="field-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="field-label">추천 시기</label>
              <input
                type="text"
                className="field-input"
                placeholder="예: 봄 벚꽃철"
                value={bestSeason}
                onChange={(e) => setBestSeason(e.target.value)}
              />
            </div>
          </div>

          <div className="season-chip-row">
            <span className="chip-helper">추천 시기</span>
            {quickSeasonChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className={bestSeason === chip ? 'quick-chip active' : 'quick-chip'}
                onClick={() => setBestSeason(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <div
            className={isDragOver ? 'photo-input-box drag-over' : 'photo-input-box'}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
          >
            <div className="photo-controls">
              <label className="file-upload-btn">
                <IconCamera size={14} />
                <span>사진 파일 선택</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  hidden
                />
              </label>
              <span className="or-divider">또는 드래그 · Ctrl+V /</span>
              <input
                type="url"
                className="field-input photo-url-input"
                placeholder="이미지 URL 붙여넣기 (https://...)"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setPreviewBroken(false);
                  if (e.target.value) {
                    setUploadedPreview('');
                    resetCropControls();
                  }
                }}
              />
              {previewSrc && (
                <button
                  type="button"
                  className="remove-photo-btn"
                  onClick={() => {
                    setUploadedPreview('');
                    setImageUrl('');
                    resetCropControls();
                  }}
                >
                  사진 제거
                </button>
              )}
            </div>

            {previewSrc && (
              <div className="crop-editor">
                <div className="crop-toolbar">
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
                    onReset={resetCropControls}
                  />
                </div>

                <div className="preview-stage-wrapper">
                  <div
                    ref={stageRef}
                    className={`photo-preview-stage ${isContain ? 'contain-bg' : 'draggable'} ${isSnapped90 ? 'snapped-90' : ''}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                  >
                    {previewBroken ? (
                      <div className="preview-broken-box">
                        이미지를 불러올 수 없는 URL입니다. 다른 이미지 주소나 내 사진 파일을 선택해 주세요.
                      </div>
                    ) : (
                      <>
                        {isContain && (
                          <img
                            src={previewSrc}
                            alt=""
                            aria-hidden="true"
                            className="contain-blur-backdrop"
                          />
                        )}
                        <img
                          src={previewSrc}
                          alt="미리보기"
                          draggable={false}
                          onError={() => setPreviewBroken(true)}
                          className={isContain ? 'preview-main-img contain-centered' : 'preview-main-img'}
                          style={
                            isContain
                              ? { transform: rotation !== 0 ? `rotate(${rotation}deg)` : 'none' }
                              : {
                                  objectFit: 'cover',
                                  objectPosition: `${focalX}% ${focalY}%`,
                                  transform: computedTransform,
                                  transformOrigin: `${focalX}% ${focalY}%`,
                                }
                          }
                        />
                        {!isContain && (
                          <div className="rule-of-thirds-grid" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                            <span />
                          </div>
                        )}

                        {/* Photoshop-style top rotation dial handle */}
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

                        {isRotatingHandle && (
                          <div className="ps-angle-hud">
                            {rotation}° {isSnapped90 ? '· 90° 직각 고정' : ''}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="preview-meta-row">
                    <p className="preview-caption">
                      {isContain
                        ? '원본 비율 전체 보기: 정중앙 배치되며 상단 회전 핸들이나 수치 입력으로 자유롭게 회전할 수 있습니다.'
                        : '수치를 클릭해 직접 입력하거나, 사진 드래그 · 휠 줌 · 상단 회전 핸들(90° 자석 스냅)로 정밀 조절하세요.'}
                    </p>
                    <span className="coord-pill">
                      {isContain
                        ? `CENTER · ${rotation}°`
                        : `X ${focalX}% · Y ${focalY}% · ${zoom.toFixed(1)}x · ${rotation}°`}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {errorMsg && <p className="form-error-msg">{errorMsg}</p>}

          <div className="form-grid-bottom">
            <input
              type="text"
              className="field-input"
              placeholder="이곳에서 하고 싶은 것 · 여행 한줄 메모"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit" className="save-spot-btn">
              아카이브에 저장
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
