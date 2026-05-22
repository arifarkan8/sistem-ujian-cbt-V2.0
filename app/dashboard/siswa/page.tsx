"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronRight, FileText, Clock, CheckCircle2, Loader2 } from 'lucide-react';

export default function StudentDashboardHome() {
    const [subjects, setSubjects] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDaftarUjian = async () => {
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch('/api/siswa/dashboard', {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const result = await res.json();
                
                if (res.ok && result.mapelList) {
                    setSubjects(result.mapelList);
                }
            } catch (error) {
                console.error("Gagal mengambil data ujian:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDaftarUjian();
    }, []);

    // Fungsi pembantu untuk menyimpan sesi ke localStorage saat tombol diklik
    const handleSaveSession = (item: any) => {
        // Menggunakan item.sesiId, jika tidak ada fallback ke item.id
        const targetSesiId = item.sesiId || item.id; 
        
        if (targetSesiId) {
            localStorage.setItem("cbt_sesi_id", targetSesiId.toString());
            localStorage.setItem("sesiId", targetSesiId.toString()); // Fallback untuk alternatif penamaan
            console.log(` ✅ [DASHBOARD] Berhasil menyimpan sesiId: ${targetSesiId} untuk mapel: ${item.namaMapel}`);
        } else {
            console.error(" ❌ [DASHBOARD] Gagal menyimpan sesiId karena data tidak ditemukan pada object item:", item);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Daftar Mata Pelajaran</h1>
                <p className="text-slate-500 mt-2 font-medium">Pilih mata pelajaran yang akan diujikan pada sesi ini.</p>
            </header>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-slate-800 text-white text-sm tracking-wide">
                                <th className="py-4 px-6 font-semibold w-16 text-center">NO.</th>
                                <th className="py-4 px-6 font-semibold">NAMA MATA PELAJARAN</th>
                                <th className="py-4 px-6 font-semibold">DETAIL UJIAN</th>
                                <th className="py-4 px-6 font-semibold text-center">STATUS</th>
                                <th className="py-4 px-6 font-semibold text-center w-32">AKSI</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-10 text-center text-slate-500 font-medium">
                                        <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                                        Memuat jadwal ujian...
                                    </td>
                                </tr>
                            ) : subjects.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-10 text-center text-slate-500 font-medium">
                                        Belum ada jadwal ujian yang tersedia saat ini.
                                    </td>
                                </tr>
                            ) : (
                                subjects.map((item, index) => (
                                    <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="py-4 px-6 text-center text-slate-500 font-medium">
                                            {index + 1}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className={`font-bold text-base ${item.status === 'Selesai' ? 'text-slate-400' : 'text-slate-800'}`}>
                                                {item.namaMapel}
                                            </span>
                                            <p className="text-xs text-slate-500 mt-0.5">{item.guru}</p>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className={`flex items-center gap-4 text-xs font-medium ${item.status === 'Selesai' ? 'text-slate-400' : 'text-slate-500'}`}>
                                                <span className="flex items-center gap-1.5"><FileText size={14} /> {item.totalSoal} Soal</span>
                                                <span className="flex items-center gap-1.5"><Clock size={14} /> {item.durasi}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            {item.status === 'Tersedia' ? (
                                                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold tracking-wide">
                                                    TERSEDIA
                                                </span>
                                            ) : (
                                                <span className="inline-block px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-xs font-bold tracking-wide uppercase">
                                                    {item.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            {item.status === 'Tersedia' ? (
                                                /* PERBAIKAN: Menambahkan onClick handler pada Link untuk simpan token sesi */
                                                <Link 
                                                    href={`/dashboard/siswa/${item.slug}`}
                                                    onClick={() => handleSaveSession(item)}
                                                >
                                                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 transition-colors shadow-sm text-sm active:scale-95">
                                                        Pilih <ChevronRight size={16} />
                                                    </button>
                                                </Link>
                                            ) : (
                                                <div className="w-full bg-slate-50 text-slate-400 font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 border border-slate-200 text-sm cursor-not-allowed">
                                                    <CheckCircle2 size={16} /> Ditutup
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}