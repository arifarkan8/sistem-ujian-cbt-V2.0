"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function TambahJadwalUjianPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [referensi, setReferensi] = useState({ kelas: [], mapel: [] });
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    const [formData, setFormData] = useState({ namaUjian: '', mapelId: '', kelasId: '', tanggalUjian: '', waktuMulai: '', waktuSelesai: '' });

    // Tarik data referensi untuk Dropdown
    useEffect(() => {
        const fetchReferensi = async () => {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch('/api/admin/akademik', { headers: { "Authorization": `Bearer ${token}` }});
            const result = await res.json();
            if (result.success) setReferensi(result.data);
        };
        fetchReferensi();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch('/api/admin/ujian', {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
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
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl relative">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/admin/manajemen-ujian">
                    <button className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><ArrowLeft size={20} /></button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Buat Jadwal Ujian Baru</h1>
                    <p className="text-slate-500 mt-1">Lengkapi form di bawah untuk membuat jadwal ujian.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-bold text-slate-700">Nama Ujian *</label>
                            <input required type="text" value={formData.namaUjian} onChange={(e) => setFormData({...formData, namaUjian: e.target.value})} placeholder="Contoh: Penilaian Akhir Semester" className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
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
                        <button type="submit" disabled={isLoading} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium transition-colors flex items-center shadow-lg shadow-emerald-600/20">
                            {isLoading ? <Loader2 className="h-5 w-5 mr-2 animate-spin" /> : <Save className="h-5 w-5 mr-2" />} Simpan Jadwal
                        </button>
                    </div>
                </form>
            </div>
            <FeedbackModal isOpen={feedback.isOpen} type={feedback.type === 'error' ? 'error' : 'success'} message={feedback.message} onClose={() => setFeedback({...feedback, isOpen: false})} />
        </div>
    );
}