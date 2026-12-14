import { Suspense } from 'react';
import Link from 'next/link';
import spots from '@/data/spots';
import SpotDetailView from '@/components/SpotDetailView';

export function generateStaticParams() {
  return spots.map((spot) => ({ id: String(spot.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const spot = spots.find((s) => s.id === Number(id));
  return { title: spot ? spot.title : '여행지 상세' };
}

export default function SpotDetailPage({ params }) {
  return (
    <main>
      <Link href="/" className="back-link">← 버킷리스트로</Link>

      <Suspense fallback={<div className="empty-card">🧭 여행지 정보를 불러오는 중...</div>}>
        <SpotDetailLoader params={params} />
      </Suspense>
    </main>
  );
}

async function SpotDetailLoader({ params }) {
  const { id } = await params;
  const initialSpot = spots.find((s) => s.id === Number(id)) || null;

  return <SpotDetailView spotId={id} initialSpot={initialSpot} />;
}
