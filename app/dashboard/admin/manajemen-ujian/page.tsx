"use client";

import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import DeleteConfirmModal from '@/app/components/DeleteConfirmModal';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function ManajemenUjianPage() {
    const [jadwalList, setJadwalList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    const fetchJadwal = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch('/api/admin/ujian', { headers: { "Authorization": `Bearer ${token}` }});
            const result = await res.json();
            if (result.success) setJadwalList(result.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchJadwal(); }, []);

    const handleDeleteConfirm = async () => {
        if (!selectedId) return;
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/ujian/${selectedId}`, { method: 'DELETE', headers: { "Authorization": `Bearer ${token}` }});
            const result = await res.json();
            setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
            if (res.ok) fetchJadwal();
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Gagal menghapus data" });
        } finally {
            setIsDeleteModalOpen(false);
        }
    };

    const getStatusBadge = (status: string) => {
        if (status === 'Berjalan') return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">Berjalan</span>;
        if (status === 'Menunggu') return <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200">Menunggu</span>;
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full border border-slate-200">Selesai</span>;
    };

    const filteredJadwal = jadwalList.filter(j => j.namaUjian?.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Manajemen Ujian & Token</h1>
                <p className="text-slate-500 mt-1">Atur jadwal pelaksanaan ujian untuk seluruh kelas dan mata pelajaran.</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-5 w-5 text-slate-400" /></div>
                    <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Cari nama ujian..." className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                </div>
                
                <Link href="/dashboard/admin/manajemen-ujian/tambah" className="w-full sm:w-auto">
                    <button className="flex items-center justify-center w-full px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-sm shadow-emerald-600/20">
                        <Plus className="h-5 w-5 mr-2" /> Buat Jadwal Ujian
                    </button>
                </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                            <tr>
                                <th className="py-4 px-6 font-bold text-center">No</th>
                                <th className="py-4 px-6 font-bold">Nama Ujian</th>
                                <th className="py-4 px-6 font-bold">Kelas</th>
                                <th className="py-4 px-6 font-bold">Mata Pelajaran</th>
                                <th className="py-4 px-6 font-bold">Tanggal & Waktu</th>
                                <th className="py-4 px-6 font-bold text-center">Status</th>
                                <th className="py-4 px-6 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                            {isLoading ? <tr><td colSpan={7} className="py-10 text-center"><Loader2 className="animate-spin inline text-emerald-600" /></td></tr> : null}
                            {!isLoading && filteredJadwal.length === 0 ? <tr><td colSpan={7} className="py-10 text-center text-slate-500">Belum ada jadwal ujian.</td></tr> : null}
                            {!isLoading && filteredJadwal.map((schedule, index) => (
                                <tr key={schedule.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-center">{index + 1}</td>
                                    <td className="py-4 px-6 font-bold text-slate-800">{schedule.namaUjian}</td>
                                    <td className="py-4 px-6 font-medium">{schedule.kelas?.namaKelas || "Semua Kelas"}</td>
                                    <td className="py-4 px-6">{schedule.mapel?.namaMapel || "-"}</td>
                                    <td className="py-4 px-6 font-mono text-xs">{schedule.tanggalUjian} ({schedule.waktuMulai} - {schedule.waktuSelesai})</td>
                                    <td className="py-4 px-6 text-center">{getStatusBadge(schedule.status)}</td>
                                    <td className="py-4 px-6 text-center">
                                        <div className="flex justify-center items-center gap-2">
                                            <Link href={`/dashboard/admin/manajemen-ujian/edit/${schedule.id}`}>
                                                <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit"><Edit size={18} /></button>
                                            </Link>
                                            <button onClick={() => { setSelectedId(schedule.id); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDeleteConfirm} />
            <FeedbackModal isOpen={feedback.isOpen} type={feedback.type === 'error' ? 'error' : 'success'} message={feedback.message} onClose={() => setFeedback({...feedback, isOpen: false})} />
        </div>
    );
}