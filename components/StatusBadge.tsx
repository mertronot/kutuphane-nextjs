interface StatusBadgeProps {
  durum: string;
}

export default function StatusBadge({ durum }: StatusBadgeProps) {
  if (durum === 'AKTIF') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
        ● Aktif Ödünç
      </span>
    );
  }

  if (durum === 'GECIKTI') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 animate-pulse">
        ⚠️ Gecikti
      </span>
    );
  }

  if (durum === 'IADE_EDILDI') {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
        ✓ İade Edildi
      </span>
    );
  }

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
      {durum}
    </span>
  );
}
