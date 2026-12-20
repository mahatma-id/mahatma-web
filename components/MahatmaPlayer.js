"use client";
import { useState } from 'react';
import { getYoutubeEmbedUrl, getYoutubeThumb } from '@/lib/youtube';

/**
 * Player video dengan bingkai khas Mahatma Academy.
 * Iframe YouTube baru dimuat setelah tombol play ditekan (lebih ringan & tampilan poster tetap bermerek).
 */
export default function MahatmaPlayer({ youtubeId, title, label, autoStart = false, className = '' }) {
  const [playingId, setPlayingId] = useState(autoStart ? youtubeId : null);
  const [thumbSrc, setThumbSrc] = useState(null);

  // Reset otomatis ketika video yang dipilih berganti (tanpa efek tambahan)
  const isPlaying = playingId === youtubeId;
  const poster = thumbSrc?.id === youtubeId ? thumbSrc.src : getYoutubeThumb(youtubeId);

  if (!youtubeId) return null;

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl md:rounded-[2rem] bg-black shadow-2xl shadow-emerald-950/40 ring-1 ring-white/10 ${className}`}>
      <div className="relative aspect-video w-full">
        {isPlaying ? (
          <iframe
            key={youtubeId}
            src={getYoutubeEmbedUrl(youtubeId)}
            title={title || 'Video Mahatma Academy'}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlayingId(youtubeId)}
            className="group absolute inset-0 h-full w-full cursor-pointer text-left"
            aria-label={`Putar video: ${title || ''}`}
          >
            <img
              src={poster}
              alt={title || 'Video Mahatma Academy'}
              onError={() => setThumbSrc({ id: youtubeId, src: getYoutubeThumb(youtubeId, 'hqdefault') })}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.55)_100%)]" />

            {/* Watermark brand */}
            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 backdrop-blur-md md:left-6 md:top-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.7)]" />
              <span className="text-[9px] font-black uppercase tracking-[0.25em] text-white md:text-[10px]">Mahatma Theater</span>
            </div>
            {label && (
              <span className="absolute right-4 top-4 rounded-full bg-yellow-400 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-slate-900 shadow-lg md:right-6 md:top-6 md:text-[10px]">
                {label}
              </span>
            )}

            {/* Tombol play */}
            <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
              <span className="absolute h-20 w-20 animate-ping rounded-full bg-emerald-500/30 md:h-28 md:w-28" />
              <span className="absolute h-24 w-24 rounded-full border border-white/20 md:h-32 md:w-32" />
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-[0_0_40px_rgba(16,185,129,0.6)] transition-transform duration-300 group-hover:scale-110 md:h-20 md:w-20">
                <svg className="ml-1 h-7 w-7 text-white md:h-9 md:w-9" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 001.52.85l11.05-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" /></svg>
              </span>
            </span>

            {title && (
              <div className="absolute inset-x-0 bottom-0 p-4 md:p-8">
                <h3 className="line-clamp-2 text-base font-black leading-snug text-white drop-shadow-lg sm:text-xl md:text-3xl">{title}</h3>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-300 md:text-xs">Klik untuk memutar</p>
              </div>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
