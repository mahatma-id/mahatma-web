"use client";
import { useState } from 'react';
import Link from 'next/link';
import MahatmaPlayer from '@/components/MahatmaPlayer';
import VideoShareButton from '@/components/VideoShareButton';
import { getYoutubeThumb, getVideoPath } from '@/lib/youtube';

function FilmStrip({ position }) {
  return (
    <div aria-hidden="true" className={`absolute inset-x-0 ${position === 'top' ? 'top-0' : 'bottom-0'} flex h-5 items-center gap-3 overflow-hidden bg-black/60 px-2 md:h-6`}>
      {Array.from({ length: 80 }).map((_, i) => (
        <span key={i} className="h-2 w-4 shrink-0 rounded-[2px] bg-white/10 md:h-2.5 md:w-5" />
      ))}
    </div>
  );
}

export function Equalizer({ className = '' }) {
  return (
    <span aria-hidden="true" className={`inline-flex h-3 items-end gap-[2px] ${className}`}>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span key={i} className="w-[3px] origin-bottom rounded-full bg-current animate-[equalizer_0.9s_ease-in-out_infinite]" style={{ animationDelay: `${d}s`, height: '100%' }} />
      ))}
    </span>
  );
}

/**
 * Section video di beranda dengan tampilan "bioskop" khas Mahatma Academy.
 * videos: [{ id, title, desc, label, youtubeId }]
 */
export default function VideoTheater({ videos = [] }) {
  const [activeId, setActiveId] = useState(null);
  const [userPicked, setUserPicked] = useState(false);

  if (videos.length === 0) return null;

  const active = videos.find(v => v.id === activeId) || videos[0];
  const activeIndex = videos.findIndex(v => v.id === active.id);

  const pick = (id) => {
    setActiveId(id);
    setUserPicked(true);
    if (window.innerWidth < 1024) {
      document.getElementById('mahatma-theater-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section id="video" className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white md:px-12 md:py-28 lg:px-16">
      <FilmStrip position="top" />
      <FilmStrip position="bottom" />

      {/* Aurora & tekstur */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-emerald-600/25 blur-[120px]" />
        <div className="absolute -right-24 bottom-0 h-[24rem] w-[24rem] rounded-full bg-yellow-500/15 blur-[120px]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-emerald-400/10 blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-10 flex flex-col items-center gap-6 text-center md:mb-14 lg:flex-row lg:items-end lg:justify-between lg:text-left">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-300 md:text-xs">Mahatma Theater</span>
            </div>
            <h2 className="text-3xl font-black leading-[1.1] md:text-5xl lg:text-6xl">
              Tonton, Pelajari,{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-yellow-300 bg-clip-text text-transparent">Bagikan.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-xs font-light leading-relaxed text-slate-400 md:text-base lg:mx-0">
              Kumpulan video kegiatan, pelatihan, dan wawasan dari Mahatma Academy &mdash; putar langsung di sini tanpa meninggalkan halaman.
            </p>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="text-5xl font-black leading-none text-white/90 md:text-7xl">{String(activeIndex + 1).padStart(2, '0')}</span>
            <span className="flex flex-col text-left text-[10px] font-bold uppercase tracking-widest">
              <span className="text-emerald-400">Episode</span>
              <span>dari {String(videos.length).padStart(2, '0')}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panggung utama */}
          <div id="mahatma-theater-stage" className={`lg:col-span-8 ${videos.length === 1 ? "lg:col-start-3" : ""}`}>
            <div className="relative">
              <div aria-hidden="true" className="absolute -inset-1 rounded-[2.2rem] bg-gradient-to-br from-emerald-500/40 via-transparent to-yellow-400/30 opacity-70 blur-md" />
              <MahatmaPlayer
                key={active.id}
                youtubeId={active.youtubeId}
                title={active.title}
                label={active.label}
                autoStart={userPicked}
                className="relative"
              />
            </div>

            <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm md:flex-row md:items-center md:justify-between md:p-6">
              <div className="min-w-0">
                <div className="mb-2 flex items-center gap-2 text-emerald-400">
                  <Equalizer />
                  <span className="text-[10px] font-black uppercase tracking-[0.25em]">Sedang Diputar</span>
                </div>
                <h3 className="text-lg font-bold leading-snug md:text-2xl">{active.title}</h3>
                {active.desc && <p className="mt-2 line-clamp-2 text-xs font-light leading-relaxed text-slate-400 md:text-sm">{active.desc}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <VideoShareButton videoId={active.id} title={active.title} />
                <Link href={getVideoPath(active.id)} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white shadow-lg shadow-emerald-900/40 transition hover:bg-emerald-500 md:px-5 md:text-xs">
                  Layar Penuh
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Playlist */}
          {videos.length > 1 && (
            <aside className="lg:col-span-4">
              <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-sm md:p-4">
                <div className="mb-3 flex items-center justify-between px-2 pt-1">
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Playlist</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">{videos.length} video</span>
                </div>
                <ol className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 lg:max-h-[30rem] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 [scrollbar-width:thin] [scrollbar-color:rgba(16,185,129,0.5)_transparent]">
                  {videos.map((v, i) => {
                    const isActive = v.id === active.id;
                    return (
                      <li key={v.id} className="w-60 shrink-0 snap-start lg:w-auto">
                        <button
                          type="button"
                          onClick={() => pick(v.id)}
                          aria-current={isActive ? 'true' : undefined}
                          className={`group flex w-full flex-col gap-3 rounded-xl p-2 text-left transition-all duration-300 lg:flex-row lg:items-center ${isActive ? 'bg-emerald-500/15 ring-1 ring-emerald-400/50' : 'hover:bg-white/5'}`}
                        >
                          <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-slate-800 lg:w-36">
                            <img src={getYoutubeThumb(v.youtubeId, 'mqdefault')} alt={v.title} loading="lazy" className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${isActive ? 'opacity-60' : ''}`} />
                            {isActive ? (
                              <span className="absolute inset-0 flex items-center justify-center text-emerald-300"><Equalizer className="h-5" /></span>
                            ) : (
                              <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/90">
                                  <svg className="ml-0.5 h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 001.52.85l11.05-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" /></svg>
                                </span>
                              </span>
                            )}
                            <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-black text-white">{String(i + 1).padStart(2, '0')}</span>
                          </div>
                          <div className="min-w-0">
                            {v.label && <span className="mb-1 block text-[9px] font-black uppercase tracking-widest text-yellow-400">{v.label}</span>}
                            <p className={`line-clamp-2 text-xs font-bold leading-snug md:text-sm ${isActive ? 'text-emerald-300' : 'text-slate-200 group-hover:text-white'}`}>{v.title}</p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
