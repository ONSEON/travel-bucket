import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <span className="brand-badge">TRAVEL</span>
          <span>마이 트래블 아카이브</span>
        </Link>
        <nav className="site-nav">
          <Link href="/">버킷리스트</Link>
          <Link href="/about">아카이브 소개</Link>
        </nav>
      </div>
    </header>
  );
}
