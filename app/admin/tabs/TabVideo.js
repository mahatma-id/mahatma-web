"use client";
import { useState, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { deleteItem } from '../utils';
import { getYoutubeId, getYoutubeThumb, getVideoPath } from '@/lib/youtube';

const emptyForm = { title: '', youtubeUrl: '', desc: '', label: '', isFeatured: false, isHidden: false };

export default function TabVideo() {
    const [videos, setVideos] = useState([]);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => {
        const unsub = onSnapshot(query(collection(db, "videos"), orderBy("createdAt", "desc")), snap => setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
        return () => unsub();
    }, []);

    const previewId = getYoutubeId(form.youtubeUrl);
    const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

    const cancelEdit = () => { setEditId(null); setForm(emptyForm); };
    const handleEdit = (v) => {
        setEditId(v.id);
        setForm({ title: v.title || '', youtubeUrl: v.youtubeUrl || '', desc: v.desc || '', label: v.label || '', isFeatured: !!v.isFeatured, isHidden: !!v.isHidden });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const saveVideo = async (e) => {
        e.preventDefault();
        if (!previewId) { alert('Link YouTube tidak valid. Contoh: https://www.youtube.com/watch?v=xxxxxxxxxxx atau https://youtu.be/xxxxxxxxxxx'); return; }
        setLoading(true);
        try {
            const data = { ...form, title: form.title.trim(), label: form.label.trim(), youtubeUrl: form.youtubeUrl.trim(), youtubeId: previewId, updatedAt: serverTimestamp() };
            if (editId) await updateDoc(doc(db, "videos", editId), data);
            else await addDoc(collection(db, "videos"), { ...data, createdAt: serverTimestamp() });
            alert("Berhasil!"); cancelEdit();
        } catch (err) { alert(err.message); }
        setLoading(false);
    };

    const toggleField = async (v, field) => {
        try { await updateDoc(doc(db, "videos", v.id), { [field]: !v[field] }); } catch (err) { alert(err.message); }
    };

    const copyShareLink = async (id) => {
        await navigator.clipboard.writeText(`${window.location.origin}${getVideoPath(id)}`);
        setCopiedId(id); setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="max-w-5xl">
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-900">
                <b>Mahatma Theater</b> &mdash; video tampil di beranda dan bisa diputar langsung. Link yang dibagikan pengunjung mengarah ke halaman website (<code className="rounded bg-white px-1">/video/...</code>), bukan ke YouTube.
                Video bertanda <b>Unggulan</b> tampil pertama di layar utama; jika tidak ada, video terbaru yang tampil.
            </div>

            <form onSubmit={saveVideo} className="mb-8 space-y-4 rounded-2xl border bg-white p-4 shadow-sm md:p-6">
                {editId && (
                    <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-100 p-3 text-xs font-bold text-orange-800">
                        <span>Sedang Mengedit Video</span>
                        <button type="button" onClick={cancelEdit} className="rounded border border-orange-200 bg-white px-3 py-1 text-orange-600 hover:bg-orange-50">Batal Edit</button>
                    </div>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
                    <div className="space-y-4 md:col-span-3">
                        <div>
                            <label className="mb-1 block text-xs font-bold text-slate-700">Link YouTube</label>
                            <input type="text" value={form.youtubeUrl} onChange={set('youtubeUrl')} className="w-full rounded-lg border p-2.5 text-sm md:p-3" placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..." required />
                            {form.youtubeUrl && !previewId && <p className="mt-1 text-[11px] font-bold text-red-500">Link belum dikenali sebagai video YouTube.</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-slate-700">Judul Video</label>
                            <input type="text" value={form.title} onChange={set('title')} className="w-full rounded-lg border p-2.5 text-sm font-bold md:p-3" required />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-slate-700">Label (opsional)</label>
                            <input type="text" value={form.label} onChange={set('label')} className="w-full rounded-lg border p-2.5 text-sm md:p-3" placeholder="Cth: Webinar, Highlight, Testimoni" maxLength={24} />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-bold text-slate-700">Deskripsi (opsional)</label>
                            <textarea rows="3" value={form.desc} onChange={set('desc')} className="w-full rounded-lg border p-2.5 text-sm md:p-3"></textarea>
                        </div>
                        <div className="flex flex-wrap gap-5">
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                                <input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} className="h-4 w-4 accent-emerald-600" /> Jadikan Unggulan
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                                <input type="checkbox" checked={form.isHidden} onChange={set('isHidden')} className="h-4 w-4 accent-slate-600" /> Sembunyikan dari beranda
                            </label>
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-bold text-slate-700">Preview</label>
                        <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-slate-900">
                            {previewId ? (
                                <iframe key={previewId} src={`https://www.youtube-nocookie.com/embed/${previewId}?rel=0`} title="Preview" className="h-full w-full" allow="encrypted-media; picture-in-picture" allowFullScreen />
                            ) : (
                                <span className="px-4 text-center text-xs text-slate-500">Tempel link YouTube untuk melihat preview</span>
                            )}
                        </div>
                    </div>
                </div>
                <button disabled={loading} className="mt-2 w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-bold text-white md:w-auto">
                    {loading ? 'Memproses...' : (editId ? 'Perbarui Video' : 'Tambah Video')}
                </button>
            </form>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map(v => {
                    const yid = v.youtubeId || getYoutubeId(v.youtubeUrl);
                    return (
                        <div key={v.id} className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm ${v.isHidden ? 'opacity-60' : ''}`}>
                            <div className="relative aspect-video bg-slate-200">
                                {yid && <img src={getYoutubeThumb(yid, 'mqdefault')} alt={v.title} className="h-full w-full object-cover" />}
                                <div className="absolute left-2 top-2 flex gap-1">
                                    {v.isFeatured && <span className="rounded bg-yellow-400 px-2 py-0.5 text-[9px] font-black uppercase text-slate-900">Unggulan</span>}
                                    {v.isHidden && <span className="rounded bg-slate-700 px-2 py-0.5 text-[9px] font-black uppercase text-white">Tersembunyi</span>}
                                    {v.label && <span className="rounded bg-emerald-600 px-2 py-0.5 text-[9px] font-black uppercase text-white">{v.label}</span>}
                                </div>
                            </div>
                            <div className="flex flex-1 flex-col p-3">
                                <h4 className="mb-3 line-clamp-2 flex-1 text-sm font-bold text-slate-900">{v.title}</h4>
                                <div className="flex flex-wrap gap-1.5">
                                    <button onClick={() => handleEdit(v)} className="rounded bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-600 transition hover:bg-indigo-100">Edit</button>
                                    <button onClick={() => toggleField(v, 'isFeatured')} className="rounded bg-yellow-50 px-2 py-1 text-[10px] font-bold text-yellow-700 transition hover:bg-yellow-100">{v.isFeatured ? 'Lepas Unggulan' : 'Unggulkan'}</button>
                                    <button onClick={() => toggleField(v, 'isHidden')} className="rounded bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600 transition hover:bg-slate-200">{v.isHidden ? 'Tampilkan' : 'Sembunyikan'}</button>
                                    <button onClick={() => copyShareLink(v.id)} className="rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 transition hover:bg-emerald-100">{copiedId === v.id ? 'Tersalin!' : 'Salin Link'}</button>
                                    <button onClick={() => deleteItem('videos', v.id)} className="rounded bg-red-50 px-2 py-1 text-[10px] font-bold text-red-500 transition hover:bg-red-100">Hapus</button>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {videos.length === 0 && <div className="col-span-full py-10 text-center text-slate-400">Belum ada video.</div>}
            </div>
        </div>
    );
}
