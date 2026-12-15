'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

export default function Pagination({ totalCount, currentPage, pageSize }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const totalPages = Math.ceil(totalCount / pageSize);
  if (totalPages <= 1) return null;

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-2 border-t border-slate-200 mt-6 text-sm text-slate-600">
      <div>
        Toplam <span className="font-semibold text-slate-900">{totalCount}</span> kayıttan{' '}
        <span className="font-semibold text-slate-900">{startRecord}-{endRecord}</span> arası gösteriliyor
      </div>

      <div className="flex items-center gap-1.5">
        {/* Önceki Sayfa */}
        {currentPage > 1 ? (
          <Link
            href={createPageUrl(currentPage - 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Önceki</span>
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed">
            <ChevronLeft className="w-4 h-4" />
            <span>Önceki</span>
          </span>
        )}

        {/* Sayfa Numaraları */}
        <div className="flex items-center gap-1 px-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
            const isCurrent = pageNum === currentPage;
            return (
              <Link
                key={pageNum}
                href={createPageUrl(pageNum)}
                className={`w-8 h-8 flex items-center justify-center rounded-md font-medium text-sm transition ${
                  isCurrent
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {pageNum}
              </Link>
            );
          })}
        </div>

        {/* Sonraki Sayfa */}
        {currentPage < totalPages ? (
          <Link
            href={createPageUrl(currentPage + 1)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition"
          >
            <span>Sonraki</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        ) : (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed">
            <span>Sonraki</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
  );
}
