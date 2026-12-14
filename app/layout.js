import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: {
    default: '마이 트래블 아카이브',
    template: '%s | 마이 트래블 아카이브',
  },
  description: '가보고 싶은 여행지와 버킷리스트 스팟을 사진과 함께 기록하는 아카이브',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
