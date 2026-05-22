"use client";

import React, { useState, useEffect } from 'react';
import { GraduationCap, Users, Activity, Database, Info, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';

export default function AdminDashboard() {
    // Tambahkan 'logs: []' di dalam state
    const [dashboardData, setDashboardData] = useState({
        stats: { totalSiswa: 0, totalGuru: 0, ujianAktif: 0, totalBankSoal: 0 },
        jadwal: [],
        logs: [] // <-- Data logs ditampung di sini
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch('/api/admin/dashboard', {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const result = await res.json();
                
                if (result.success) {
                    setDashboardData(result.data);
                }
            } catch (error) {
                console.error("Gagal memuat data dashboard", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getStatusBadge = (status: string) => {
        if (status === 'Berjalan') return <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">Berjalan</span>;
        if (status === 'Menunggu') return <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200">Menunggu</span>;
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-full border border-slate-200">Selesai</span>;
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Selamat Datang, Administrator!</h1>
                <p className="text-slate-500 mt-2 font-medium">Gunakan menu di samping untuk mengelola data sistem ujian.</p>
            </div>

            {/* Statistic Cards */}
            {isLoading ? (
                <div className="flex justify-center items-center py-10 bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <Loader2 className="animate-spin text-emerald-600 mr-3" size={24} /> 
                    <span className="text-slate-500 font-medium">Memuat statistik dashboard...</span>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl mr-5">
                            <GraduationCap size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Siswa</p>
                            <p className="text-3xl font-black text-slate-800">{dashboardData.stats.totalSiswa.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl mr-5">
                            <Users size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Total Guru</p>
                            <p className="text-3xl font-black text-slate-800">{dashboardData.stats.totalGuru.toLocaleString('id-ID')}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4 bg-amber-50 text-amber-500 rounded-2xl mr-5">
                            <Activity size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Ujian Aktif</p>
                            <p className="text-3xl font-black text-slate-800">{dashboardData.stats.ujianAktif.toLocaleString('id-ID')}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-4 bg-purple-50 text-purple-600 rounded-2xl mr-5">
                            <Database size={28} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Bank Soal</p>
                            <p className="text-3xl font-black text-slate-800">{dashboardData.stats.totalBankSoal.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Bottom Section: Jadwal & Log */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Jadwal Ujian Terbaru */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-lg font-bold text-slate-800">Jadwal Ujian Terbaru</h2>
                    </div>
                    <div className="p-6 flex-1">
                        {isLoading ? (
                            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-600" /></div>
                        ) : dashboardData.jadwal.length === 0 ? (
                            <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 font-medium">Belum ada jadwal ujian yang terdaftar.</div>
                        ) : (
                            <div className="space-y-4">
                                {dashboardData.jadwal.map((jadwal: any) => (
                                    <div key={jadwal.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-base">
                                                {jadwal.mapel?.namaMapel || "Mata Pelajaran Umum"} 
                                                <span className="text-slate-400 font-medium text-sm ml-2">(Kelas {jadwal.kelas?.namaKelas || "Semua"})</span>
                                            </h3>
                                            <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
                                                {jadwal.tanggalUjian} • {jadwal.waktuMulai} - {jadwal.waktuSelesai} WIB
                                            </p>
                                        </div>
                                        <div className="shrink-0 ml-4">
                                            {getStatusBadge(jadwal.status)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Log Aktivitas Dinamis */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="text-lg font-bold text-slate-800">Log Aktivitas Terbaru</h2>
                    </div>
                    <div className="p-6 flex-1">
                        {isLoading ? (
                            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-600" /></div>
                        ) : dashboardData.logs.length === 0 ? (
                            <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 font-medium">Belum ada log aktivitas.</div>
                        ) : (
                            <div className="space-y-6">
                                {dashboardData.logs.map((log: any) => (
                                    <div key={log.id} className="flex gap-4">
                                        <div className="mt-0.5">
                                            <div className="p-2 bg-blue-50 text-blue-600 rounded-full">
                                                <Info size={16} />
                                            </div>
                                        </div>
                                        <div>
                                            {/* Nama User akan ditampilkan jika ada, jika tidak ada fallback ke "Sistem" */}
                                            <p className="text-sm font-medium text-slate-800">
                                                <span className="font-bold">{log.user?.username || "Sistem"}:</span> {log.aktivitas}
                                            </p>
                                            {/* Format tanggal agar rapi */}
                                            <p className="text-xs text-slate-400 mt-1">
                                                {new Date(log.waktu).toLocaleString('id-ID', { 
                                                    dateStyle: 'medium', 
                                                    timeStyle: 'short' 
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}