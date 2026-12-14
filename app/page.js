import spots from '@/data/spots';
import TravelArchiveNoSSR from '@/components/TravelArchiveNoSSR';

export default function Home() {
  return (
    <main>
      <div className="page-head">
        <h1>🧭 여행지 · 버킷리스트 아카이브</h1>
        <p className="page-sub">다녀온 인생 여행지와 앞으로 떠나고 싶은 스팟을 사진과 함께 모아보세요.</p>
      </div>
      <TravelArchiveNoSSR initialSpots={spots} />
    </main>
  );
}
