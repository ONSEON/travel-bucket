import Link from 'next/link';

export const metadata = {
  title: '아카이브 소개',
};

export default function AboutPage() {
  return (
    <main>
      <Link href="/" className="back-link">← 버킷리스트로 돌아가기</Link>
      <div className="detail-card">
        <span className="media-chip inline">TRAVEL BUCKET ARCHIVE</span>
        <h1 className="detail-title">🧭 마이 트래블 아카이브 소개</h1>
        <p className="detail-desc">
          바다·휴양지부터 알프스 트레킹, 도심 야경 드라이브, 해외 버킷리스트까지
          나만의 여행 코스와 추억을 사진 카드 형태로 정리하고 달성률을 관리하는 큐레이션 아카이브입니다.
        </p>

        <div className="about-grid">
          <div className="about-box">
            <h3>📷 나만의 사진 추가</h3>
            <p>내 기기의 사진 파일을 직접 올리거나 이미지 URL을 입력해 나만의 여행 카드를 등록할 수 있습니다.</p>
          </div>
          <div className="about-box">
            <h3>📊 버킷 달성률 추적</h3>
            <p>다녀온 곳과 가보고 싶은 곳을 체크하면 히어로 대시보드 통계와 달성률이 실시간으로 반영됩니다.</p>
          </div>
          <div className="about-box">
            <h3>📝 상세 가이드 &amp; 메모</h3>
            <p>기본 추천 스팟은 물론 직접 추가한 여행지도 상세 페이지에서 확인하고 나만의 여행 메모를 남길 수 있습니다.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
