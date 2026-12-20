"use client";
import { useEffect, useState } from 'react';

/**
 * - Mendaftarkan service worker (halaman offline + game saat koneksi putus).
 * - Saat koneksi putus ketika pengunjung sedang membuka website, muncul notifikasi kecil
 *   dengan tombol untuk bermain game "Tangkap Ilmu" sambil menunggu.
 */
export default function OfflineSupport() {
  const [offline, setOffline] = useState(false);
  const [backOnline, setBackOnline] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    let timer;
    const goOffline = () => { clearTimeout(timer); setOffline(true); setBackOnline(false); setDismissed(false); };
    const goOnline = () => {
      setOffline(false); setBackOnline(true); setPlaying(false);
      timer = setTimeout(() => setBackOnline(false), 3500);
    };
    if (!navigator.onLine) goOffline();
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e) => { if (e.key === 'Escape') setPlaying(false); };
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [playing]);

  return (
    <>
      {/* Toast status koneksi */}
      {((offline && !dismissed && !playing) || backOnline) && (
        <div role="status" className="fixed inset-x-3 bottom-4 z-[120] mx-auto flex max-w-md animate-[fadeIn_0.25s_ease-out] items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/95 p-3 pr-2 text-white shadow-2xl backdrop-blur-md sm:bottom-6">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${backOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
            {backOnline ? (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            ) : (
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M8.5 16.5a5 5 0 017 0M5 13a10 10 0 0114 0M1.5 9.5a15 15 0 0121 0" /></svg>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">{backOnline ? 'Koneksi kembali!' : 'Koneksi terputus'}</p>
            <p className="text-[11px] text-slate-400">{backOnline ? 'Anda bisa melanjutkan menjelajah.' : 'Main game sambil menunggu?'}</p>
          </div>
          {!backOnline && (
            <>
              <button type="button" onClick={() => setPlaying(true)} className="shrink-0 rounded-full bg-emerald-600 px-4 py-2 text-[10px] font-black uppercase tracking-widest transition hover:bg-emerald-500">
                Main
              </button>
              <button type="button" onClick={() => setDismissed(true)} aria-label="Tutup" className="shrink-0 rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </>
          )}
        </div>
      )}

      {/* Pop-up game */}
      {playing && (
        <div role="dialog" aria-modal="true" aria-label="Game Tangkap Ilmu" className="fixed inset-0 z-[130] flex items-center justify-center p-3 md:p-8">
          <button type="button" aria-label="Tutup game" onClick={() => setPlaying(false)} className="absolute inset-0 cursor-default bg-slate-950/85 backdrop-blur-sm" />
          <div className="relative w-full max-w-2xl animate-[fadeIn_0.25s_ease-out]">
            <div className="mb-3 flex items-center justify-between text-white">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-400">Mahatma Mini Game</p>
                <p className="text-lg font-black">Tangkap Ilmu</p>
              </div>
              <button type="button" onClick={() => setPlaying(false)} aria-label="Tutup game" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white hover:text-slate-900">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="rounded-[1.6rem] bg-gradient-to-br from-emerald-500/60 via-white/5 to-yellow-400/50 p-1.5 shadow-2xl shadow-emerald-900/40">
              <iframe src="/offline.html?embed=1" title="Game Tangkap Ilmu" onLoad={(e) => e.currentTarget.focus()} className="block h-[60vh] max-h-[440px] w-full rounded-[1.2rem] bg-slate-950" />
            </div>
            <p className="mt-3 text-center text-[11px] text-slate-400">Geser/ketuk layar atau pakai tombol &larr; &rarr; &middot; Spasi untuk mulai</p>
          </div>
        </div>
      )}
    </>
  );
}
