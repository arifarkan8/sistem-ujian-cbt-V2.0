"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Edit, Trash2, Plus, Loader2 } from 'lucide-react';
import DeleteConfirmModal from '@/app/components/DeleteConfirmModal'; 
import FeedbackModal from '@/app/components/FeedbackModal'; 

export default function DataGuruPage() {
    const [gurus, setGurus] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // State untuk Modal Hapus
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    // State untuk Modal Notifikasi
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    // Fetch Data
    const fetchGurus = async () => {
        try {
            const res = await fetch('/api/admin/guru');
            const result = await res.json();
            if (res.ok) setGurus(result.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchGurus(); }, []);

    // EKSEKUSI HAPUS
    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/guru/${selectedId}`, {
                method: 'DELETE',
                headers: { "Authorization": `Bearer ${token}` }
            });
            const result = await res.json();
            
            if (res.ok) {
                setFeedback({ isOpen: true, type: 'success', message: result.message });
                fetchGurus(); // Refresh tabel otomatis
            } else {
                setFeedback({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Koneksi gagal" });
        }
    };

    const filteredGurus = gurus.filter(g => 
        (g.nama || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (g.nip || '').includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Manajemen Data Guru</h1>
                    <p className="text-slate-500 mt-1">Kelola data guru, mata pelajaran, dan akses akun sistem CBT.</p>
                </div>
                <Link href="/dashboard/admin/data-guru/tambah">
                    <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-emerald-600/20 active:scale-95 transition-all">
                        <Plus size={20} /> Tambah Guru
                    </button>
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        {/* PERBAIKAN: Menambahkan text-slate-900 agar ketikan terbaca */}
                        <input 
                            type="text" 
                            placeholder="Cari NIP atau Nama Lengkap..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="w-full pl-11 pr-4 py-2.5 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none" 
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                            <tr>
                                <th className="py-4 px-6 font-bold">No</th>
                                <th className="py-4 px-6 font-bold">NIP</th>
                                <th className="py-4 px-6 font-bold">Nama Lengkap</th>
                                <th className="py-4 px-6 font-bold">Jabatan</th>
                                <th className="py-4 px-6 font-bold">Mata Pelajaran</th>
                                <th className="py-4 px-6 font-bold text-center">Status</th>
                                <th className="py-4 px-6 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {isLoading ? (
                                <tr><td colSpan={7} className="py-10 text-center"><Loader2 className="animate-spin inline text-emerald-600" /></td></tr>
                            ) : filteredGurus.length === 0 ? (
                                <tr><td colSpan={7} className="py-10 text-center text-slate-500">Data tidak ditemukan.</td></tr>
                            ) : (
                                filteredGurus.map((guru, idx) => (
                                    <tr key={guru.id} className="hover:bg-slate-50">
                                        <td className="py-4 px-6 font-medium text-slate-500">{idx + 1}</td>
                                        <td className="py-4 px-6 font-mono text-slate-700">{guru.nip}</td>
                                        <td className="py-4 px-6 font-bold text-slate-800">{guru.nama}</td>
                                        <td className="py-4 px-6 text-slate-600">{guru.jabatan || "-"}</td>
                                        <td className="py-4 px-6 font-medium text-emerald-600">
                                            {/* PERBAIKAN: Menampilkan relasi Mata Pelajaran */}
                                            {guru.mapel && guru.mapel.length > 0 
                                                ? guru.mapel.map((m: any) => m.namaMapel).join(", ") 
                                                : "-"
                                            }
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            {guru.user?.isActive ? (
                                                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">Aktif</span>
                                            ) : (
                                                <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">Nonaktif</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center justify-center gap-2">
                                                <Link href={`/dashboard/admin/data-guru/edit/${guru.id}`}>
                                                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit size={18} /></button>
                                                </Link>
                                                <button 
                                                    onClick={() => { setSelectedId(guru.id); setDeleteModalOpen(true); }}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteConfirmModal 
                isOpen={deleteModalOpen} 
                onClose={() => setDeleteModalOpen(false)} 
                onConfirm={handleDelete} 
            />
            
            <FeedbackModal 
                isOpen={feedback.isOpen} 
                type={feedback.type} 
                message={feedback.message} 
                onClose={() => setFeedback({...feedback, isOpen: false})} 
            />
        </div>
    );
}