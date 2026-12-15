import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';


export const metadata: Metadata = {
  title: 'Kütüphane Ödünç ve Envanter Yönetim Sistemi',
  description: 'BTÖ-303 Ara Uygulama 2 - Next.js, Prisma ve SQLite tabanlı modern kütüphane yönetim platformu',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className={`min-h-full flex flex-col bg-slate-50 text-slate-900`}>
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
        <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 space-y-1">
            <p className="font-medium text-slate-700">
              BTÖ-303 Ara Uygulama 2 · Kütüphane Ödünç ve Envanter Yönetim Sistemi
            </p>
            <p>
              Next.js 16 App Router · TypeScript · Prisma ORM · SQLite · Tailwind CSS
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
