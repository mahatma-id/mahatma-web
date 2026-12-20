"use client";
import { use, useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MahatmaPlayer from '@/components/MahatmaPlayer';
import VideoShareButton from '@/components/VideoShareButton';
import { Equalizer } from '@/components/VideoTheater';
import { getYoutubeId, getYoutubeThumb, getVideoPath } from '@/lib/youtube';

export default function VideoDetail({ params }) {
  const { id } = use(params);
  const [video, setVideo] = useState(null);
  const [others, setOthers] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | notfound

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'videos', id));
        if (cancelled) return;
        if (!snap.exists()) { setStatus('notfound'); return; }
        const data = snap.data();
        const youtubeId = data.youtubeId || getYoutubeId(data.youtubeUrl);
        if (!youtubeId) { setStatus('notfound'); return; }
        setVideo({ id: snap.id, ...data, youtubeId });
        setStatus('ready');

        const list = await getDocs(query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(9)));
        if (cancelled) return;
        setOthers(list.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .map(v => ({ ...v, youtubeId: v.youtubeId || getYoutubeId(v.youtubeUrl) }))
          .filter(v => v.id !== id && v.youtubeId && !v.isHidden)
          .slice(0, 6));
      } catch (err) {
        console.error(err);
        if (!cancelled) setStatus('notfound');
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  let dateStr = '';
  if (video?.createdAt?.toDate) dateStr = video.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-emerald-500 selection:text-white">
      <Navbar />

      <main className="relative overflow-hidden px-4 pb-16 pt-28 md:px-12 md:pb-24 md:pt-36 lg:px-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-emerald-600/20 blur-[130px]" />
          <div className="absolute -right-32 top-1/3 h-[26rem] w-[26rem] rounded-full bg-yellow-500/10 blur-[130px]" />
        </div>

        <div className="container relative z-10 mx-auto max-w-6xl">
          <nav className="mb-6 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 md:text-xs">
            <Link href="/" className="transition hover:text-emerald-400">Beranda</Link>
            <span>/</span>
            <Link href="/#video" className="transition hover:text-emerald-400">Mahatma Theater</Link>
          </nav>

          {status === 'loading' && (
            <div className="aspect-video w-full animate-pulse rounded-[2rem] bg-white/5" />
          )}

          {status === 'notfound' && (
            <div className="flex flex-col items-center rounded-[2rem] border border-white/10 bg-white/[0.03] px-6 py-20 text-center">
              <p className="mb-2 text-5xl font-black text-white/20">404</p>
              <h1 className="mb-3 text-xl font-bold md:text-2xl">Video tidak ditemukan</h1>
              <p className="mb-8 text-sm text-slate-400">Video ini mungkin sudah dihapus atau link-nya salah.</p>
              <Link href="/#video" className="rounded-full bg-emerald-600 px-6 py-3 text-xs font-black uppercase tracking-widest transition hover:bg-emerald-500">Lihat Video Lainnya</Link>
            </div>
          )}

          {status === 'ready' && video && (
            <>
              <div className="relative">
                <div aria-hidden="true" className="absolute -inset-1 rounded-[2.2rem] bg-gradient-to-br from-emerald-500/40 via-transparent to-yellow-400/30 opacity-70 blur-md" />
                <MahatmaPlayer key={video.id} youtubeId={video.youtubeId} title={video.title} label={video.label} className="relative" />
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 md:mt-10 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <div className="mb-3 flex flex-wrap items-center gap-3 text-[10px] font-black uppercase tracking-[0.25em]">
                    <span className="flex items-center gap-2 text-emerald-400"><Equalizer /> Mahatma Theater</span>
                    {video.label && <span className="rounded-full bg-yellow-400 px-2.5 py-1 text-slate-900">{video.label}</span>}
                    {dateStr && <span className="text-slate-500">{dateStr}</span>}
                  </div>
                  <h1 className="text-2xl font-black leading-tight md:text-4xl">{video.title}</h1>
                  {video.desc && <p className="mt-4 whitespace-pre-line text-sm font-light leading-relaxed text-slate-300 md:text-base">{video.desc}</p>}
                </div>

                <div className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm md:p-6">
                  <p className="mb-1 text-sm font-bold">Suka video ini?</p>
                  <p className="mb-5 text-xs font-light leading-relaxed text-slate-400">Bagikan ke rekan dan kolega Anda. Mereka akan menontonnya langsung di website Mahatma Academy.</p>
                  <div className="flex flex-wrap gap-3">
                    <VideoShareButton videoId={video.id} title={video.title} />
                    <Link href="/#kontak" className="inline-flex items-center rounded-full bg-emerald-600 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition hover:bg-emerald-500 md:px-5 md:text-xs">Hubungi Kami</Link>
                  </div>
                </div>
              </div>

              {others.length > 0 && (
                <section className="mt-16 md:mt-20">
                  <div className="mb-6 flex items-end justify-between">
                    <div>
                      <span className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-emerald-400 md:text-xs">Tonton Juga</span>
                      <h2 className="text-xl font-black md:text-3xl">Video Lainnya</h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {others.map(v => (
                      <Link key={v.id} href={getVideoPath(v.id)} className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-white/[0.06]">
                        <div className="relative aspect-video overflow-hidden bg-slate-800">
                          <img src={getYoutubeThumb(v.youtubeId, 'mqdefault')} alt={v.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                          <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 shadow-lg transition group-hover:scale-110">
                            <svg className="ml-0.5 h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 001.52.85l11.05-6.86a1 1 0 000-1.7L9.52 4.29A1 1 0 008 5.14z" /></svg>
                          </span>
                          {v.label && <span className="absolute right-3 top-3 rounded-full bg-yellow-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-slate-900">{v.label}</span>}
                        </div>
                        <p className="line-clamp-2 p-4 text-sm font-bold leading-snug text-slate-200 group-hover:text-white">{v.title}</p>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
