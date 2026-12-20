"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useTheme } from 'next-themes';
import LeafletMap from '@/components/LeafletMap';
import { getMapCoordinates } from '@/lib/mapCoordinates';

const SOCIALS = [
  { key: 'instagram', name: 'Instagram', hover: 'hover:bg-gradient-to-br hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7]',
    path: 'M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z' },
  { key: 'tiktok', name: 'TikTok', hover: 'hover:bg-black',
    path: 'M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z' },
  { key: 'youtube', name: 'YouTube', hover: 'hover:bg-[#FF0000]',
    path: 'M23.5 6.19a3.02 3.02 0 00-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 00.5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 002.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 002.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z' },
  { key: 'linkedin', name: 'LinkedIn', hover: 'hover:bg-[#0A66C2]',
    path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z' },
];

const QUICK_LINKS = [
  { label: 'Tentang Kami', href: '/tentang-kami' },
  { label: 'Layanan', href: '/#layanan' },
  { label: 'Produk & Portofolio', href: '/produk' },
  { label: 'Tim Pakar', href: '/tim' },
  { label: 'Insight', href: '/insight' },
  { label: 'Events', href: '/events' },
  { label: 'Mitra Kerja', href: '/mitra-kerja' },
  { label: 'Mahatma Theater', href: '/#video' },
];

function ContactItem({ href, icon, label, value, external }) {
  const content = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-400">
        <svg className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">{icon}</svg>
      </span>
      <span className="min-w-0 text-left">
        <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">{label}</span>
        <span className="block break-words text-sm font-semibold leading-snug text-slate-700 transition group-hover:text-emerald-600 dark:text-slate-200 dark:group-hover:text-emerald-400">{value}</span>
      </span>
    </>
  );
  if (!href) return <div className="group flex items-start gap-3">{content}</div>;
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-start gap-3">
      {content}
    </a>
  );
}

export default function Footer() {
  const [settings, setSettings] = useState({});
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const unsubSettings = onSnapshot(doc(db, "settings", "general"), snap => {
      if (snap.exists()) setSettings(snap.data());
    });
    return () => unsubSettings();
  }, []);

  const rawPhone = settings.phone || "6285185639375";
  let waNumber = rawPhone.replace(/[^0-9]/g, '');
  if (waNumber.startsWith('0')) waNumber = '62' + waNumber.substring(1);

  const isDark = mounted && resolvedTheme === 'dark';
  const logoSrc = isDark ? "/Logo Mode Gelap.png" : "/Logo Mode Terang.png";
  const hasLocation = Boolean(settings.address || settings.mapLink || settings.mapUrl || getMapCoordinates(settings));
  const socials = SOCIALS.filter(s => settings[s.key] && settings[s.key].trim() && settings[s.key].trim() !== '#');

  return (
    <footer className="relative mt-auto overflow-hidden bg-slate-50 px-4 pb-6 pt-14 transition-colors duration-300 dark:bg-slate-950 md:px-12 md:pb-8 md:pt-20 lg:px-16">
      {/* Garis aksen & cahaya dekoratif */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-600 via-emerald-400 to-yellow-400" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl dark:bg-emerald-500/10" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-yellow-300/15 blur-3xl dark:bg-yellow-500/5" />

      <div className="container relative mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">

          {/* KOLOM 1: BRAND */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left lg:col-span-4">
            <Link href="/" className="mb-5 inline-block">
              {mounted ? (
                <img src={logoSrc} alt="Mahatma Academy" className="h-11 w-auto object-contain object-left md:h-14" />
              ) : (
                <div className="h-11 w-40 animate-pulse rounded bg-slate-200/40 md:h-14" />
              )}
            </Link>
            <p className="mb-6 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {settings.footerDesc || "Mempersiapkan diri menghadapi perubahan zaman dan membuat bisnis Anda tetap relevan di masa depan."}
            </p>

            {socials.length > 0 && (
              <>
                <p className="mb-3 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Ikuti Kami</p>
                <div className="flex flex-wrap justify-center gap-2.5 md:justify-start">
                  {socials.map(s => (
                    <a
                      key={s.key}
                      href={settings[s.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      title={s.name}
                      className={`flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:text-white hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 ${s.hover}`}
                    >
                      <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="currentColor"><path d={s.path} /></svg>
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* KOLOM 2: MENU CEPAT */}
          <div className="text-center md:text-left lg:col-span-2">
            <h4 className="mb-5 text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white">Jelajahi</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-1">
              {QUICK_LINKS.map(l => (
                <li key={l.href}>
                  <Link href={l.href} className="group inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400">
                    <span className="h-px w-0 bg-emerald-500 transition-all duration-300 group-hover:w-3" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* KOLOM 3: KONTAK */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white md:text-left">Hubungi Kami</h4>
            <div className="mx-auto flex max-w-sm flex-col gap-4 md:mx-0">
              <ContactItem
                href={`https://wa.me/${waNumber}`}
                external
                label="WhatsApp"
                value={rawPhone}
                icon={<path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.5a1 1 0 01-.5 1.2l-2.26 1.13a11.04 11.04 0 005.52 5.52l1.13-2.26a1 1 0 011.2-.5l4.5 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z" />}
              />
              {settings.email && (
                <ContactItem
                  href={`mailto:${settings.email}`}
                  label="Email"
                  value={settings.email}
                  icon={<path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />}
                />
              )}
              {settings.address && (
                <ContactItem
                  href={settings.mapLink}
                  external
                  label="Alamat"
                  value={settings.address}
                  icon={<><path strokeLinecap="round" strokeLinejoin="round" d="M17.66 16.66L13.41 20.9a2 2 0 01-2.83 0l-4.24-4.24a8 8 0 1111.32 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></>}
                />
              )}
            </div>
          </div>

          {/* KOLOM 4: LOKASI */}
          <div className="lg:col-span-3">
            <h4 className="mb-5 text-center text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 dark:text-white md:text-left">Lokasi Kami</h4>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {hasLocation ? (
                <LeafletMap
                  address={settings.address}
                  latitude={settings.latitude}
                  longitude={settings.longitude}
                  mapLink={settings.mapLink}
                  fallbackImage={settings.mapUrl}
                  className="h-44 w-full rounded-xl md:h-48"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400 dark:bg-slate-800 md:h-48">Maps belum diatur</div>
              )}
            </div>
            {settings.mapLink && (
              <a href={settings.mapLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-700 transition hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                Petunjuk Arah
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 7L7 17M17 7H8m9 0v9" /></svg>
              </a>
            )}
          </div>
        </div>

        {/* Wordmark besar dekoratif */}
        <div aria-hidden="true" className="pointer-events-none mt-12 select-none overflow-hidden text-center md:mt-16">
          <span className="block bg-gradient-to-b from-slate-200 to-transparent bg-clip-text text-[18vw] font-black leading-[0.8] tracking-tighter text-transparent dark:from-slate-800 lg:text-[11rem]">
            MAHATMA
          </span>
        </div>

        {/* COPYRIGHT */}
        <div className="relative flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:border-slate-800 md:flex-row md:text-[11px]">
          <p className="text-center">&copy; {new Date().getFullYear()} Mahatma Academy. All rights reserved.</p>
          <div className="flex items-center gap-4 md:gap-6">
            <Link href="/privacy-policy" className="transition hover:text-emerald-600">Privacy Policy</Link>
            <Link href="/terms-of-service" className="transition hover:text-emerald-600">Terms of Service</Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Kembali ke atas"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white transition hover:-translate-y-0.5 hover:bg-emerald-600 dark:bg-slate-800"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
