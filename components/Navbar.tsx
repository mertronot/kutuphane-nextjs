'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BookOpen, Library, Users, Tags, ArrowLeftRight, Menu, X, PlusCircle } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Gösterge Paneli', icon: Library },
    { href: '/kitaplar', label: 'Kitaplar', icon: BookOpen },
    { href: '/oduncler', label: 'Ödünç İşlemleri', icon: ArrowLeftRight },
    { href: '/kategoriler', label: 'Kategoriler', icon: Tags },
    { href: '/uyeler', label: 'Üyeler', icon: Users },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="bg-slate-900 text-white shadow-md sticky top-0 z-40 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Başlık */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-amber-400 hover:text-amber-300 transition-colors">
              <Library className="w-7 h-7 text-amber-400" />
              <span className="tracking-tight hidden sm:inline">Kütüphane Sistemi</span>
              <span className="sm:hidden font-extrabold text-amber-400">KÜTÜPHANE</span>
            </Link>
          </div>

          {/* Masaüstü Gezinme Linkleri (E1) */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Hızlı Eylem Butonu */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/oduncler/yeni"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Ödünç Ver</span>
            </Link>
          </div>

          {/* Mobil Menü Butonu (E2) */}
          <div className="md:hidden flex items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Menüyü aç/kapat"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobil Menü Çekmecesi (E2: 375px yatay taşmasız) */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-base font-medium ${
                  active
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <Link
              href="/oduncler/yeni"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-emerald-600 text-white font-medium text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Yeni Ödünç Ver</span>
            </Link>
            <Link
              href="/kitaplar/yeni"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-amber-600 text-white font-medium text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Yeni Kitap Ekle</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
