import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getYoutubeId, getYoutubeThumb, getVideoAbsoluteUrl } from '@/lib/youtube';

// PREVIEW SAAT LINK VIDEO DIBAGIKAN KE WHATSAPP, FB, X, DLL (OPEN GRAPH)
export async function generateMetadata({ params }) {
  const { id } = await params;

  try {
    const snap = await getDoc(doc(db, 'videos', id));
    if (snap.exists()) {
      const video = snap.data();
      const youtubeId = video.youtubeId || getYoutubeId(video.youtubeUrl);
      const desc = video.desc
        ? (video.desc.length > 155 ? `${video.desc.substring(0, 155)}...` : video.desc)
        : 'Tonton video terbaru dari Mahatma Academy.';
      // hqdefault selalu tersedia (480x360) & ringan, aman untuk preview WhatsApp
      const image = getYoutubeThumb(youtubeId, 'hqdefault');
      const url = getVideoAbsoluteUrl(id);

      return {
        title: `${video.title} | Mahatma Theater`,
        description: desc,
        alternates: { canonical: url },
        openGraph: {
          title: `${video.title} | Mahatma Theater`,
          description: desc,
          url,
          siteName: 'MAHATMA ACADEMY',
          images: [{ url: image, secureUrl: image, width: 480, height: 360, type: 'image/jpeg', alt: video.title }],
          type: 'video.other',
        },
        twitter: {
          card: 'summary_large_image',
          title: video.title,
          description: desc,
          images: [image],
        },
      };
    }
  } catch (error) {
    console.error('Error SEO Metadata Video:', error);
  }

  return { title: 'Video | MAHATMA ACADEMY' };
}

export default function VideoLayout({ children }) {
  return <>{children}</>;
}
