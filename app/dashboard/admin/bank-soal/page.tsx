"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Eye, Edit, Trash2, Loader2 } from 'lucide-react';
import DeleteConfirmModal from '@/app/components/DeleteConfirmModal';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function BankSoalPage() {
    const [bankSoal, setBankSoal] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    // Fetch Data dari API
    const fetchBankSoal = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch('/api/admin/bank-soal', {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const result = await res.json();
            
            if (result.success) {
                setBankSoal(result.data);
            }
        } catch (error) {
            console.error("Gagal mengambil data bank soal", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBankSoal();
    }, []);

    // Handle Delete
    const handleDelete = async () => {
        if (!selectedId) return;
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/bank-soal?id=${selectedId}`, {
                method: 'DELETE',
                headers: { "Authorization": `Bearer ${token}` }
            });
            const result = await res.json();
            
            if (res.ok) {
                setFeedback({ isOpen: true, type: 'success', message: result.message });
                fetchBankSoal(); // Refresh tabel setelah hapus
            } else {
                setFeedback({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Koneksi gagal saat menghapus data." });
        }
    };

    // Filter Pencarian
    const filteredSoal = bankSoal.filter(s => 
        (s.kode || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (s.mapel || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 relative">
            {/* Header Section */}
            <div>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Bank Soal</h1>
                <p className="text-slate-500 mt-1">Kelola daftar paket soal ujian dan pantau status kelengkapannya.</p>
            </div>

            {/* Action Bar: Search ONLY (Tombol Tambah Dihapus) */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Cari Kode Paket atau Mata Pelajaran..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white pl-10 pr-4 py-2.5 text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
                    />
                </div>
                {/* TOMBOL TAMBAH PAKET SOAL SENGAJA DIHILANGKAN SESUAI INSTRUKSI */}
            </div>

            {/* Data Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-xs">
                            <tr>
                                <th className="px-6 py-4 font-bold text-center w-16">No</th>
                                <th className="px-6 py-4 font-bold">Kode Paket</th>
                                <th className="px-6 py-4 font-bold">Mata Pelajaran</th>
                                <th className="px-6 py-4 font-bold">Guru Pengampu</th>
                                <th className="px-6 py-4 font-bold text-center">Jumlah Soal</th>
                                <th className="px-6 py-4 font-bold text-center">Status</th>
                                <th className="px-6 py-4 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center">
                                        <Loader2 className="animate-spin inline text-emerald-600 mb-2" size={24} />
                                        <p className="text-slate-500 font-medium">Memuat Bank Soal...</p>
                                    </td>
                                </tr>
                            ) : filteredSoal.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-slate-500 font-medium">
                                        Belum ada paket soal yang dibuat oleh Guru.
                                    </td>
                                </tr>
                            ) : (
                                filteredSoal.map((soal, index) => (
                                    <tr key={soal.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-center">{index + 1}</td>
                                        <td className="px-6 py-4 font-mono font-semibold text-slate-700">{soal.kode}</td>
                                        <td className="px-6 py-4 font-bold text-slate-800">{soal.mapel}</td>
                                        <td className="px-6 py-4">{soal.guru}</td>
                                        <td className="px-6 py-4 text-center font-black text-slate-900 text-lg">
                                            {soal.jumlahSoal}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border ${
                                                soal.status === 'Siap Uji' 
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                            }`}>
                                                {soal.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <Link href={`/dashboard/admin/bank-soal/detail/${soal.id}`}>
                                                    <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Lihat Detail Soal">
                                                        <Eye size={18} />
                                                    </button>
                                                </Link>
                                                <Link href={`/dashboard/admin/bank-soal/edit/${soal.id}`}>
                                                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Soal">
                                                        <Edit size={18} />
                                                    </button>
                                                </Link>
                                                <button 
                                                    onClick={() => { setSelectedId(soal.id); setIsDeleteModalOpen(true); }}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" 
                                                    title="Hapus Paket Soal"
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
                
                {/* Table Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-sm text-slate-500 font-medium">
                    <span>Menampilkan {filteredSoal.length} paket soal</span>
                </div>
            </div>

            <DeleteConfirmModal 
                isOpen={isDeleteModalOpen} 
                onClose={() => setIsDeleteModalOpen(false)} 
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