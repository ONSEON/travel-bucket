export default function SpotRating({ rating = 0, onChange }) {
  return (
    <div className="spot-stars" title="여행지 만족도·기대 평점">
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          className={score <= rating ? 'star-btn active' : 'star-btn'}
          onClick={() => onChange(score)}
        >
          {score <= rating ? '★' : '☆'}
        </button>
      ))}
    </div>
  );
}
