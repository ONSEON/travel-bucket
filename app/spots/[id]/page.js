import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import spots from '@/data/spots';
import TravelNotes from '@/components/TravelNotes';

const categoryLabels = {
  ocean: '🌊 바다·휴양',
  nature: '🏔️ 자연·트레킹',
  city: '🏙️ 도시·야경',
  overseas: '✈️ 해외 버킷',
};

export function generateStaticParams() {
  return spots.map((spot) => ({ id: String(spot.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const spot = spots.find((s) => s.id === Number(id));
  return { title: spot ? spot.title : '여행지 없음' };
}

export default function SpotDetailPage({ params }) {
  return (
    <main>
      <Link href="/" className="back-link">← 버킷리스트로</Link>

      <Suspense fallback={<p className="empty">🧭 여행지 정보를 불러오는 중...</p>}>
        <SpotDetailContent params={params} />
      </Suspense>
    </main>
  );
}

async function SpotDetailContent({ params }) {
  const { id } = await params;
  const spot = spots.find((s) => s.id === Number(id));

  if (!spot) notFound();

  const stars = '★'.repeat(spot.rating) + '☆'.repeat(5 - spot.rating);
  const catLabel = categoryLabels[spot.category] || spot.category;

  return (
    <>
      <article className="detail-card">
        {spot.image && (
          <div className="detail-banner">
            <img src={spot.image} alt={spot.title} />
          </div>
        )}

        <div className="detail-badges">
          <span className="media-chip inline">{catLabel}</span>
          <span className="spot-location">📍 {spot.location}</span>
          {spot.bestSeason && <span className="spot-season">🗓️ 추천 시기: {spot.bestSeason}</span>}
        </div>

        <h1 className="detail-title">{spot.title}</h1>
        <p className="detail-stars">{stars} ({spot.rating}.0)</p>
        <p className="detail-desc">{spot.description}</p>
      </article>

      <TravelNotes spotId={spot.id} initialNotes={spot.initialNotes} />
    </>
  );
}
