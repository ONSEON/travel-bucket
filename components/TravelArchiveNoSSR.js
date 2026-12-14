'use client';

import dynamic from 'next/dynamic';

const TravelArchive = dynamic(() => import('@/components/TravelArchive'), {
  ssr: false,
  loading: () => <p className="empty-card">🧭 여행 버킷리스트를 불러오는 중...</p>,
});

export default function TravelArchiveNoSSR({ initialSpots }) {
  return <TravelArchive initialSpots={initialSpots} />;
}
