import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: {
    default: '나만의 여행버킷 | Editorial Travel Archive',
    template: '%s | 나만의 여행버킷',
  },
  description: '다녀온 여행지와 꿈꾸는 버킷리스트 스팟을 기록하는 감각적 여행 큐레이션 아카이브',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400&family=Noto+Serif+KR:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Navbar />
        {children}
        <footer className="site-footer">
          <div className="site-footer-inner">
            <span className="footer-brand">MY TRAVEL ARCHIVE — 나만의 여행버킷</span>
            <span>CURATED PLACES &amp; BUCKET LIST JOURNAL</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
