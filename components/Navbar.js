import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <span className="brand-title">나만의 여행버킷</span>
          <span className="brand-divider">/</span>
          <span className="brand-sub">TRAVEL ARCHIVE</span>
        </Link>
        <nav className="site-nav">
          <Link href="/" className="nav-link">ARCHIVE</Link>
          <Link href="/about" className="nav-link">ABOUT</Link>
        </nav>
      </div>
    </header>
  );
}
