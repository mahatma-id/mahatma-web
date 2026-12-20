"use client";
import { useEffect, useRef, useState } from 'react';
import { getVideoAbsoluteUrl, getVideoPath } from '@/lib/youtube';

/**
 * Tombol bagikan video. Link yang dibagikan selalu halaman /video/[id] milik website Mahatma Academy,
 * bukan link YouTube, sehingga penonton tetap berada di website.
 */
export default function VideoShareButton({ videoId, title, variant = 'dark', align = 'left', className = '' }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const getUrl = () => (typeof window !== 'undefined' ? `${window.location.origin}${getVideoPath(videoId)}` : getVideoAbsoluteUrl(videoId));
  const shareText = `Tonton "${title}" di Mahatma Academy`;

  const handleMainClick = async () => {
    const url = getUrl();
    // Di HP: gunakan menu share bawaan perangkat
    if (typeof navigator !== 'undefined' && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, text: shareText, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
    }
    setOpen(o => !o);
  };

  const copyLink = async () => {
    const url = getUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const enc = encodeURIComponent;
  const channels = [
    { name: 'WhatsApp', color: 'bg-[#25D366]', href: () => `https://wa.me/?text=${enc(`${shareText}\n${getUrl()}`)}`,
      icon: <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.4 9.4 0 01-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36A9.42 9.42 0 1112.04 21.5zm8.02-17.44A11.3 11.3 0 0012.04.75C5.8.75.72 5.83.72 12.07c0 2 .52 3.94 1.51 5.65L.62 23.25l5.66-1.48a11.3 11.3 0 005.41 1.38h.01c6.24 0 11.32-5.08 11.32-11.32 0-3.02-1.18-5.86-3.32-8z" /> },
    { name: 'Facebook', color: 'bg-[#1877F2]', href: () => `https://www.facebook.com/sharer/sharer.php?u=${enc(getUrl())}`,
      icon: <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" /> },
    { name: 'X', color: 'bg-black', href: () => `https://twitter.com/intent/tweet?text=${enc(shareText)}&url=${enc(getUrl())}`,
      icon: <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" /> },
    { name: 'LinkedIn', color: 'bg-[#0A66C2]', href: () => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(getUrl())}`,
      icon: <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /> },
    { name: 'Telegram', color: 'bg-[#229ED9]', href: () => `https://t.me/share/url?url=${enc(getUrl())}&text=${enc(shareText)}`,
      icon: <path d="M11.94 0C5.35 0 0 5.35 0 11.94s5.35 11.94 11.94 11.94 11.94-5.35 11.94-11.94S18.53 0 11.94 0zm5.53 8.12l-1.8 8.5c-.13.6-.49.75-1 .47l-2.75-2.03-1.33 1.28c-.15.15-.27.27-.55.27l.2-2.8 5.1-4.6c.22-.2-.05-.3-.34-.12l-6.3 3.97-2.72-.85c-.59-.18-.6-.59.12-.87l10.62-4.1c.49-.18.92.12.75.88z" /> },
  ];

  const triggerStyle = variant === 'dark'
    ? 'border-white/15 bg-white/10 text-white hover:bg-white hover:text-slate-900'
    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-500 hover:bg-emerald-600 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div ref={wrapRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={handleMainClick}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[10px] font-black uppercase tracking-widest backdrop-blur-md transition-all duration-300 md:px-5 md:text-xs ${triggerStyle}`}
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.68 13.34a3 3 0 000-2.68m0 2.68l6.63 3.32m-6.63-3.32a3 3 0 110-2.68m0 0l6.63-3.32m0 0a3 3 0 105.37-2.68 3 3 0 00-5.37 2.68zm0 9.32a3 3 0 105.37 2.68 3 3 0 00-5.37-2.68z" /></svg>
        Bagikan
      </button>

      {open && (
        <div role="menu" className={`absolute bottom-full z-50 mb-3 w-64 origin-bottom animate-[fadeIn_0.2s_ease-out] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900 ${align === 'right' ? 'right-0' : 'left-0'}`}>
          <p className="mb-3 px-1 text-[10px] font-black uppercase tracking-widest text-slate-400">Bagikan video ini</p>
          <div className="mb-3 grid grid-cols-5 gap-2">
            {channels.map(c => (
              <a key={c.name} href={c.href()} target="_blank" rel="noopener noreferrer" title={c.name} aria-label={`Bagikan ke ${c.name}`}
                 className={`flex aspect-square items-center justify-center rounded-xl text-white transition hover:-translate-y-0.5 hover:shadow-lg ${c.color}`}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">{c.icon}</svg>
              </a>
            ))}
          </div>
          <button type="button" onClick={copyLink}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'}`}>
            {copied ? (
              <><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg> Link tersalin!</>
            ) : (
              <><svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.83 10.17a4 4 0 00-5.66 0l-4 4a4 4 0 105.66 5.66l1.1-1.1m-.76-4.9a4 4 0 005.66 0l4-4a4 4 0 00-5.66-5.66l-1.1 1.1" /></svg> Salin Link</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
