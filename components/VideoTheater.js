"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import MahatmaPlayer from '@/components/MahatmaPlayer';
import VideoShareButton from '@/components/VideoShareButton';
import ContinuousMarquee from '@/components/ContinuousMarquee';
import { getYoutubeThumb, getVideoPath } from '@/lib/youtube';

export function Equalizer({ className = '' }) {
  return (
    <span aria-hidden="true" className={`inline-flex h-3 items-end gap-[2px] ${className}`}>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span key={i} className="w-[3px] origin-bottom rounded-full bg-current animate-[equalizer_0.9s_ease-in-out_infinite]" style={{ animationDelay: `${d}s`, height: '100%' }} />
      ))}
    </span>
  );
}

function VideoCard({ video, onPlay }) {
  return (
    <button
      type="button"
      onClick={() => onPlay(video)}
      className="group w-60 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] text-left transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-white/[0.08] hover:shadow-xl hover:shadow-emerald-950/50 sm:w-64 md:w-72"
    >
      <div className="relative aspect-video overflow-hidden bg-slate-800">
        <img src={getYoutubeThumb(video.youtubeId, 'mqdefault')} alt={video.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-500/90 shadow-[0_0_25px_rgba(16,185,129,0.6)] ring-4 ring-white/15 transition duration-300 group-hover:scale-110 group-hover:bg-emerald-400">
          <svg className="ml-0.5 h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 001.52.85l11.05-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" /></svg>
        </span>
        {video.label && (
          <span className="absolute left-2 top-2 rounded-full bg-yellow-400 px-2 py-0.5 text-[8px] font-black uppercase tracking-widest text-slate-900 md:text-[9px]">{video.label}</span>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug text-slate-200 group-hover:text-white md:text-sm">{video.title}</p>
      </div>
    </button>
  );
}

function VideoModal({ video, onClose }) {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = prevOverflow; document.removeEventListener('keydown', esc); };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={video.title} className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-8">
      <button type="button" aria-label="Tutup" onClick={onClose} className="absolute inset-0 cursor-default bg-slate-950/85 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]" />
      <div className="relative w-full max-w-4xl animate-[fadeIn_0.25s_ease-out]">
        <button type="button" onClick={onClose} aria-label="Tutup video" className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-slate-900">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <MahatmaPlayer key={video.id} youtubeId={video.youtubeId} title={video.title} label={video.label} autoStart />
        <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900/90 p-4 text-white md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 text-emerald-400">
              <Equalizer />
              <span className="text-[9px] font-black uppercase tracking-[0.25em]">Sedang Diputar</span>
            </div>
            <h3 className="line-clamp-2 text-sm font-bold md:text-base">{video.title}</h3>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <VideoShareButton videoId={video.id} title={video.title} align="right" />
            <Link href={getVideoPath(video.id)} className="inline-flex items-center rounded-full bg-emerald-600 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white transition hover:bg-emerald-500 md:text-xs">
              Buka Halaman
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Section video di beranda: kartu kecil bergaya "bioskop" khas Mahatma Academy.
 * Lebih dari 3 video → kartu berjalan otomatis (seperti logo mitra & tim).
 * videos: [{ id, title, desc, label, youtubeId }]
 */
export default function VideoTheater({ videos = [] }) {
  const [playing, setPlaying] = useState(null);

  if (videos.length === 0) return null;

  const isMarquee = videos.length > 3;
  const marqueeVideos = isMarquee
    ? Array.from({ length: Math.max(videos.length, 6) }, (_, i) => videos[i % videos.length])
    : videos;

  return (
    <section id="video" className="relative overflow-hidden bg-slate-950 px-4 py-12 text-white md:px-12 md:py-16 lg:px-16">
      {/* Strip film tipis */}
      {['top-0', 'bottom-0'].map(pos => (
        <div key={pos} aria-hidden="true" className={`absolute inset-x-0 ${pos} flex h-3 items-center gap-2 overflow-hidden bg-black/60 px-2`}>
          {Array.from({ length: 120 }).map((_, i) => <span key={i} className="h-1.5 w-3 shrink-0 rounded-[1px] bg-white/10" />)}
        </div>
      ))}

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-emerald-600/20 blur-[100px]" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-yellow-500/10 blur-[100px]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-300">Mahatma Theater</span>
          </div>
          <h2 className="text-xl font-black md:text-2xl">
            Tonton, Pelajari,{' '}
            <span className="bg-gradient-to-r from-emerald-300 to-yellow-300 bg-clip-text text-transparent">Bagikan.</span>
          </h2>
        </div>

        {isMarquee ? (
          <ContinuousMarquee label="Video Mahatma Academy" duration={`${Math.max(30, marqueeVideos.length * 7)}s`}>
            {marqueeVideos.map((v, i) => (
              <VideoCard key={`${v.id}-${i}`} video={v} onPlay={setPlaying} />
            ))}
          </ContinuousMarquee>
        ) : (
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {videos.map(v => <VideoCard key={v.id} video={v} onPlay={setPlaying} />)}
          </div>
        )}
      </div>

      {playing && <VideoModal video={playing} onClose={() => setPlaying(null)} />}
    </section>
  );
}
