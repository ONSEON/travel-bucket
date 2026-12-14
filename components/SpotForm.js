'use client';

import { useState } from 'react';

const categoryOptions = [
  { value: 'ocean', label: '🌊 바다·휴양' },
  { value: 'nature', label: '🏔️ 자연·트레킹' },
  { value: 'city', label: '🏙️ 도시·야경' },
  { value: 'overseas', label: '✈️ 해외 버킷' },
];

export default function SpotForm({ onAddSpot }) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('ocean');
  const [bestSeason, setBestSeason] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState('');
  const [description, setDescription] = useState('');

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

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
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    const finalImage = uploadedPreview || imageUrl.trim();

    onAddSpot({
      title: title.trim(),
      location: location.trim() || '국내 · 추천 스팟',
      category,
      bestSeason: bestSeason.trim() || '사계절 추천',
      image: finalImage,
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
    setIsOpen(false);
  }

  const previewSrc = uploadedPreview || imageUrl.trim();

  return (
    <div className="form-drawer">
      <div className="form-drawer-head">
        <div>
          <span className="drawer-title">✈️ 새로운 여행지 버킷리스트 추가</span>
          <span className="drawer-sub">어떤 사이즈·비율의 사진이든 프레임에 맞춰 깔끔하게 채워드립니다.</span>
        </div>
        <button
          type="button"
          className="toggle-form-btn"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? '✕ 닫기' : '+ 새 여행지 추가'}
        </button>
      </div>

      {isOpen && (
        <form className="spot-form" onSubmit={handleSubmit}>
          <div className="form-grid-top">
            <input
              type="text"
              className="field-input"
              placeholder="여행지 · 스팟 이름 (필수)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              type="text"
              className="field-input"
              placeholder="도시 · 국가 (예: 일본 교토, 제주 애월)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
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
            <input
              type="text"
              className="field-input"
              placeholder="추천 시기 (예: 봄 벚꽃철)"
              value={bestSeason}
              onChange={(e) => setBestSeason(e.target.value)}
            />
          </div>

          <div className="photo-input-box">
            <div className="photo-controls">
              <label className="file-upload-btn">
                📷 내 사진 파일 선택
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  hidden
                />
              </label>
              <span className="or-divider">또는</span>
              <input
                type="url"
                className="field-input photo-url-input"
                placeholder="이미지 URL 붙여넣기 (https://...)"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  if (e.target.value) setUploadedPreview('');
                }}
              />
              {previewSrc && (
                <button
                  type="button"
                  className="remove-photo-btn"
                  onClick={() => {
                    setUploadedPreview('');
                    setImageUrl('');
                  }}
                >
                  사진 지우기
                </button>
              )}
            </div>

            {previewSrc && (
              <div className="photo-preview">
                <img src={previewSrc} alt="미리보기" />
              </div>
            )}
          </div>

          <div className="form-grid-bottom">
            <input
              type="text"
              className="field-input"
              placeholder="이곳에서 하고 싶은 것 · 여행 한줄 메모"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button type="submit" className="save-spot-btn">
              버킷리스트에 담기
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
