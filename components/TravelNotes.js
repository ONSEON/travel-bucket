'use client';

import { useState, useEffect } from 'react';

export default function TravelNotes({ spotId, initialNotes = [] }) {
  const storageKey = `travel-notes-v2-${spotId}`;
  const [notes, setNotes] = useState(() => {
    if (typeof window === 'undefined') return initialNotes;
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : initialNotes;
  });
  const [writer, setWriter] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(notes));
  }, [notes, storageKey]);

  function handleAddNote(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setNotes((prev) => [
      ...prev,
      {
        id: Date.now(),
        writer: writer.trim() || '여행자',
        text: text.trim(),
      },
    ]);
    setWriter('');
    setText('');
  }

  function handleDeleteNote(id) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <section className="notes-section">
      <h3>📝 여행 팁 &amp; 한줄 기록 ({notes.length})</h3>

      <form className="note-form" onSubmit={handleAddNote}>
        <input
          type="text"
          className="field-input note-writer"
          placeholder="작성자"
          value={writer}
          onChange={(e) => setWriter(e.target.value)}
        />
        <input
          type="text"
          className="field-input note-text"
          placeholder="추천 동선, 준비물, 방문 후기를 남겨보세요..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="save-spot-btn">
          기록 추가
        </button>
      </form>

      {notes.length === 0 ? (
        <p className="empty-note">아직 남겨진 여행 팁이 없습니다. 첫 번째 메모를 남겨보세요!</p>
      ) : (
        <ul className="note-list">
          {notes.map((n) => (
            <li key={n.id} className="note-item">
              <div>
                <b className="note-author">{n.writer}</b>
                <p className="note-body">{n.text}</p>
              </div>
              <button
                type="button"
                className="delete-btn"
                onClick={() => handleDeleteNote(n.id)}
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
