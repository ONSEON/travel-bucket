import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <div className="detail-card" style={{ textAlign: 'center' }}>
        <h1>🧭 찾을 수 없는 여행지입니다</h1>
        <p className="detail-desc">주소가 잘못되었거나 아카이브에 등록되지 않은 스팟입니다.</p>
        <Link href="/" className="back-link" style={{ marginTop: '16px' }}>
          ← 버킷리스트 홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
