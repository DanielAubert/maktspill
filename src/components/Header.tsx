'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-[#1A1A1A] text-white">
      {/* Main header row - NRK style clean */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold tracking-tight">MAKTSPILL</span>
              <span className="text-sm text-gray-400">.no</span>
            </div>
            <span className="text-xs text-gray-400 tracking-wide hidden sm:block">Forstå makten bak politikken</span>
          </Link>

          {/* Navigation - NRK style inline */}
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium">
              Avstemninger
            </Link>
            <Link href="/horinger" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium flex items-center gap-2">
              Høringer
              <span className="bg-[#0066CC] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                NY
              </span>
            </Link>
            <Link href="/kommende" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium">
              Kommende
            </Link>
            <Link href="/partier" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium">
              Partier
            </Link>
            <Link href="/representanter" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium">
              Representanter
            </Link>
            <Link href="/om" className="px-4 py-2 text-sm hover:bg-white/10 rounded transition font-medium text-gray-400">
              Om oss
            </Link>
          </nav>

          {/* Search */}
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-white/10 rounded transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            {/* Mobile menu button */}
            <button className="md:hidden p-2 hover:bg-white/10 rounded transition">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
