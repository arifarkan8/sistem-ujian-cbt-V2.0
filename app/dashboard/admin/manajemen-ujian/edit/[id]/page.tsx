"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function EditJadwalUjianPage() {
    const router = useRouter();
    const params = useParams();
    const idJadwal = params.id;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [referensi, setReferensi] = useState({ kelas: [], mapel: [] });
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    const [formData, setFormData] = useState({ namaUjian: '', mapelId: '', kelasId: '', tanggalUjian: '', waktuMulai: '', waktuSelesai: '', status: '' });

    useEffect(() => {
        const fetchAllData = async () => {
            if (!idJadwal) return;
            try {
                const token = localStorage.getItem("cbt_token");
                // Tarik dropdown
                const resRef = await fetch('/api/admin/akademik', { headers: { "Authorization": `Bearer ${token}` }});
                const resultRef = await resRef.json();
                if (resultRef.success) setReferensi(resultRef.data);

                // Tarik data ujian yang mau diedit
                const resJadwal = await fetch(`/api/admin/ujian/${idJadwal}`, { headers: { "Authorization": `Bearer ${token}` }});
                const resultJadwal = await resJadwal.json();
                if (resultJadwal.success) {
                    const data = resultJadwal.data;
                    setFormData({
                        namaUjian: data.namaUjian, mapelId: data.mapelId.toString(), kelasId: data.kelasId.toString(),
                        tanggalUjian: data.tanggalUjian, waktuMulai: data.waktuMulai, waktuSelesai: data.waktuSelesai, status: data.status
                    });
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAllData();
    }, [idJadwal]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/ujian/${idJadwal}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            const result = await res.json();
            if (res.ok) {
                setFeedback({ isOpen: true, type: 'success', message: result.message });
                setTimeout(() => router.push('/dashboard/admin/manajemen-ujian'), 1500);
            } else {
                setFeedback({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Koneksi gagal" });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-emerald-600 mb-2" size={32}/><p className="text-slate-500">Memuat data jadwal...</p></div>;

    return (
        <div className="space-y-6 max-w-4xl relative">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/admin/manajemen-ujian">
                    <button className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><ArrowLeft size={20} /></button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Edit Jadwal Ujian</h1>
                    <p className="text-slate-500 mt-1">Perbarui informasi jadwal pelaksanaan ujian.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Nama Ujian *</label>
                            <input required type="text" value={formData.namaUjian} onChange={(e) => setFormData({...formData, namaUjian: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Status Ujian</label>
                            <select required value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                                <option value="Menunggu">Menunggu</option><option value="Berjalan">Berjalan</option><option value="Selesai">Selesai</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Paket Soal (Mata Pelajaran) *</label>
                            <select required value={formData.mapelId} onChange={(e) => setFormData({...formData, mapelId: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                                <option value="">Pilih Paket Soal</option>
                                {referensi.mapel.map((m: any) => <option key={m.id} value={m.id}>{m.kodeMapel} - {m.namaMapel}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Kelas Peserta *</label>
                            <select required value={formData.kelasId} onChange={(e) => setFormData({...formData, kelasId: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500">
                                <option value="">Pilih Kelas</option>
                                {referensi.kelas.map((k: any) => <option key={k.id} value={k.id}>{k.tingkat} {k.namaKelas}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Tanggal Ujian *</label>
                            <input required type="date" value={formData.tanggalUjian} onChange={(e) => setFormData({...formData, tanggalUjian: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Waktu Mulai *</label>
                            <input required type="time" value={formData.waktuMulai} onChange={(e) => setFormData({...formData, waktuMulai: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Waktu Selesai *</label>
                            <input required type="time" value={formData.waktuSelesai} onChange={(e) => setFormData({...formData, waktuSelesai: e.target.value})} className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                        <Link href="/dashboard/admin/manajemen-ujian">
                            <button type="button" className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors">Batal</button>
                        </Link>
                        <button type="submit" disabled={isSaving} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors flex items-center shadow-lg shadow-emerald-600/20">
                            {isSaving ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Save className="h-5 w-5 mr-2" />} Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>
            <FeedbackModal isOpen={feedback.isOpen} type={feedback.type === 'error' ? 'error' : 'success'} message={feedback.message} onClose={() => setFeedback({...feedback, isOpen: false})} />
        </div>
    );
}