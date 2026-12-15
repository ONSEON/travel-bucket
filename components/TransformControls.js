'use client';

import { useState, useEffect } from 'react';
import { IconRotateCcw } from './Icons';

function EditableNumberBadge({
  value,
  min,
  max,
  step = 1,
  decimals = 0,
  suffix = '',
  onChange,
  ariaLabel,
}) {
  const formatted = decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value));
  const [draft, setDraft] = useState(formatted);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value)));
    }
  }, [value, decimals, isFocused]);

  function commitValue(raw) {
    const cleaned = String(raw).replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      const rounded =
        decimals > 0
          ? Number(clamped.toFixed(decimals))
          : Math.round(clamped);
      onChange(rounded);
      setDraft(decimals > 0 ? rounded.toFixed(decimals) : String(rounded));
    } else {
      setDraft(decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value)));
    }
  }

  return (
    <span className="ps-num-box">
      <input
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        className="ps-num-input"
        value={draft}
        onFocus={(e) => {
          setIsFocused(true);
          e.target.select();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          setIsFocused(false);
          commitValue(draft);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setDraft(decimals > 0 ? Number(value).toFixed(decimals) : String(Math.round(value)));
            e.currentTarget.blur();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const next = Math.min(max, Number((Number(value) + step).toFixed(decimals)));
            onChange(next);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const next = Math.max(min, Number((Number(value) - step).toFixed(decimals)));
            onChange(next);
          }
        }}
      />
      {suffix && <span className="ps-num-suffix">{suffix}</span>}
    </span>
  );
}

// Magnetic 90-degree snap helper (like Photoshop Shift/snap feel at -180, -90, 0, 90, 180)
export function snapAngle90(rawDeg, threshold = 4) {
  const snaps = [-180, -90, 0, 90, 180];
  for (const s of snaps) {
    if (Math.abs(rawDeg - s) <= threshold) {
      return s;
    }
  }
  return Math.round(rawDeg);
}

export default function TransformControls({
  fitMode,
  focalX,
  focalY,
  zoom,
  rotation,
  onChangeFocalX,
  onChangeFocalY,
  onChangeZoom,
  onChangeRotation,
  onReset,
}) {
  const isSnapAngle = [-180, -90, 0, 90, 180].includes(Math.round(rotation));

  function stepRotate90(dir) {
    // Normalize current angle into [-180, 180] and step to nearest 90° increment
    const snaps = [-180, -90, 0, 90, 180];
    let next = rotation + dir * 90;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    // Snap cleanly to exact 90 multiple
    const nearest = snaps.reduce((best, curr) =>
      Math.abs(curr - next) < Math.abs(best - next) ? curr : best
    );
    onChangeRotation(nearest);
  }

  return (
    <div className="ps-controls-panel">
      {fitMode === 'crop' && (
        <>
          <div className="ps-control-item">
            <span className="ps-label">상하</span>
            <input
              type="range"
              min="0"
              max="100"
              value={focalY}
              onChange={(e) => onChangeFocalY(Number(e.target.value))}
            />
            <EditableNumberBadge
              value={focalY}
              min={0}
              max={100}
              step={1}
              suffix="%"
              ariaLabel="상하 위치 퍼센트"
              onChange={onChangeFocalY}
            />
          </div>

          <div className="ps-control-item">
            <span className="ps-label">좌우</span>
            <input
              type="range"
              min="0"
              max="100"
              value={focalX}
              onChange={(e) => onChangeFocalX(Number(e.target.value))}
            />
            <EditableNumberBadge
              value={focalX}
              min={0}
              max={100}
              step={1}
              suffix="%"
              ariaLabel="좌우 위치 퍼센트"
              onChange={onChangeFocalX}
            />
          </div>

          <div className="ps-control-item">
            <span className="ps-label">확대</span>
            <input
              type="range"
              min="1"
              max="2.5"
              step="0.05"
              value={zoom}
              onChange={(e) => onChangeZoom(Number(e.target.value))}
            />
            <EditableNumberBadge
              value={zoom}
              min={1}
              max={2.5}
              step={0.05}
              decimals={1}
              suffix="x"
              ariaLabel="확대 배율"
              onChange={onChangeZoom}
            />
          </div>
        </>
      )}

      {/* Free-angle rotation (-180° ~ +180°) with magnetic 90° snap + direct number input */}
      <div className="ps-control-item rotation-item">
        <span className="ps-label">회전</span>
        <input
          type="range"
          min="-180"
          max="180"
          step="1"
          value={rotation}
          onChange={(e) => onChangeRotation(snapAngle90(Number(e.target.value), 4))}
        />
        <EditableNumberBadge
          value={rotation}
          min={-180}
          max={180}
          step={1}
          suffix="°"
          ariaLabel="회전 각도"
          onChange={onChangeRotation}
        />
        <div className="ps-rot-steps">
          <button
            type="button"
            className="ps-step-btn"
            onClick={() => stepRotate90(-1)}
            title="반시계 90도 회전"
          >
            -90°
          </button>
          <button
            type="button"
            className="ps-step-btn"
            onClick={() => stepRotate90(1)}
            title="시계 90도 회전"
          >
            +90°
          </button>
        </div>
        {isSnapAngle && rotation !== 0 && (
          <span className="ps-snap-tag">90° SNAP</span>
        )}
      </div>

      {onReset && (
        <button
          type="button"
          className="reset-crop-btn"
          onClick={onReset}
          title="구도 및 회전 초기화"
        >
          <IconRotateCcw size={12} />
          <span>초기화</span>
        </button>
      )}
    </div>
  );
}
