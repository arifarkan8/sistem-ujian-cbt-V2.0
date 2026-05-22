"use client";

import React, { useState, useEffect } from 'react';
import {
    Users, Activity, CheckCircle2, Search, Wifi, WifiOff, Eye, Clock, 
    Loader2, Trash2, AlertTriangle, X, UserX
} from 'lucide-react';

export default function MonitoringPage() {
    const [searchTerm, setSearchTerm] = useState('');
    
    // State Data Monitoring
    const [students, setStudents] = useState<any[]>([]);
    const [stats, setStats] = useState({ totalPeserta: 0, active: 0, completed: 0 });
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // STATE MODAL HAPUS LOG
    const [isLogModalOpen, setIsLogModalOpen] = useState(false);
    const [isClearingLog, setIsClearingLog] = useState(false);

    // STATE MODAL HAPUS PESERTA
    const [resetModalOpen, setResetModalOpen] = useState(false);
    const [isResetting, setIsResetting] = useState(false);
    const [selectedSiswa, setSelectedSiswa] = useState<any>(null);

    const fetchMonitoringData = async () => {
        try {
            const res = await fetch('/api/guru/monitoring');
            if (res.ok) {
                const data = await res.json();
                setStudents(data.students || []);
                setStats(data.stats || { totalPeserta: 0, active: 0, completed: 0 });
                setLogs(data.logs || []);
            }
        } catch (error) {
            console.error("Gagal mengambil data monitoring:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMonitoringData();
        const interval = setInterval(() => fetchMonitoringData(), 10000);
        return () => clearInterval(interval);
    }, []);

    // FUNGSI EKSEKUSI HAPUS LOG
    const handleClearLog = async () => {
        setIsClearingLog(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch("/api/ujian/clear-log", {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });

            const result = await res.json();
            if (res.ok) {
                setIsLogModalOpen(false);
                fetchMonitoringData();
            } else {
                alert(result.message || "Gagal membersihkan log");
            }
        } catch (error) {
            alert("Terjadi kesalahan koneksi sistem.");
        } finally {
            setIsClearingLog(false);
        }
    };

    // FUNGSI EKSEKUSI HAPUS PESERTA
    const handleResetPeserta = async () => {
        if (!selectedSiswa) return;
        setIsResetting(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch("/api/guru/monitoring/reset", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}` 
                },
                body: JSON.stringify({ idUjianSiswa: selectedSiswa.id })
            });

            // Cek apakah response BUKAN JSON (misal HTML 404/500)
            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new TypeError("Oops! API tidak ditemukan (Error 404). Pastikan file route.js ada di folder yang benar.");
            }

            const result = await res.json();
            if (res.ok) {
                setResetModalOpen(false);
                setSelectedSiswa(null);
                fetchMonitoringData(); 
            } else {
                alert(result.message || "Gagal mereset peserta");
            }
        } catch (error: any) {
            console.error("Detail Error:", error);
            alert(error.message || "Terjadi kesalahan koneksi.");
        } finally {
            setIsResetting(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.nis.includes(searchTerm)
    );

    return (
        <div className="max-w-7xl mx-auto pb-10 font-sans">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Monitoring Ujian Live</h1>
                    <p className="text-slate-500 mt-2 font-medium">Pantau progres pengerjaan dan kelola peserta secara real-time.</p>
                </div>
                <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-xl font-bold text-sm border border-blue-100 animate-pulse">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Sistem Pemantauan Aktif
                </div>
            </header>

            {/* Grid Statistik */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <StatCard icon={Users} label="Total Peserta" value={isLoading ? "-" : stats.totalPeserta.toString()} color="blue" />
                <StatCard icon={Activity} label="Sedang Mengerjakan" value={isLoading ? "-" : stats.active.toString()} color="emerald" />
                <StatCard icon={CheckCircle2} label="Selesai Ujian" value={isLoading ? "-" : stats.completed.toString()} color="slate" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* KOLOM KIRI: Tabel Utama */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center">
                        <div className="pl-4 text-slate-400"><Search size={20} /></div>
                        <input
                            type="text"
                            placeholder="Cari nama atau NIS siswa..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 bg-transparent outline-none font-medium text-slate-700"
                        />
                    </div>

                    <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden flex-1">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[700px]">
                                <thead>
                                    <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-[0.15em]">
                                        <th className="py-5 px-6 font-bold">Peserta Ujian</th>
                                        <th className="py-5 px-6 font-bold text-center">Status</th>
                                        <th className="py-5 px-6 font-bold text-center">Progres</th>
                                        <th className="py-5 px-6 font-bold text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={4} className="py-10 text-center text-slate-500 font-medium">
                                                <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                                                Memuat data peserta...
                                            </td>
                                        </tr>
                                    ) : filteredStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="py-10 text-center text-slate-500 font-medium">
                                                Belum ada peserta ujian aktif.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredStudents.map((siswa) => {
                                            const [answered, total] = siswa.progress.split('/');
                                            const percentage = Number(total) > 0 ? (Number(answered) / Number(total)) * 100 : 0;
                                            return (
                                                <tr key={siswa.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="py-4 px-6">
                                                        <div className="font-bold text-slate-800">{siswa.nama}</div>
                                                        <div className="text-xs text-slate-500 font-mono mt-0.5">{siswa.nis}</div>
                                                    </td>
                                                    <td className="py-4 px-6 text-center">
                                                        {siswa.status === 'ONLINE' && (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-100"><Wifi size={14} /> Mengerjakan</span>
                                                        )}
                                                        {siswa.status === 'OFFLINE' && (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold border border-slate-200"><WifiOff size={14} /> Terputus</span>
                                                        )}
                                                        {siswa.status === 'SELESAI' && (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100"><CheckCircle2 size={14} /> Selesai</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-6 text-center">
                                                        <span className="font-bold text-slate-700">{siswa.progress}</span>
                                                        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                                            <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-6 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Lihat Layar Siswa">
                                                                <Eye size={18} />
                                                            </button>
                                                            {/* TOMBOL HAPUS PESERTA */}
                                                            <button 
                                                                onClick={() => { setSelectedSiswa(siswa); setResetModalOpen(true); }}
                                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                                                                title="Keluarkan / Reset Peserta"
                                                            >
                                                                <UserX size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* KOLOM KANAN: Live Log */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-6">
                        <div className="bg-slate-900 px-5 py-4 flex items-center justify-between">
                            <h3 className="font-bold text-white flex items-center gap-2 text-sm">
                                <Activity size={16} className="text-blue-400" /> Live Log
                            </h3>
                            <button 
                                onClick={() => setIsLogModalOpen(true)}
                                className="p-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white rounded-xl transition-all border border-red-500/20 flex items-center gap-1.5 text-xs font-bold"
                            >
                                <Trash2 size={14} /> Bersihkan
                            </button>
                        </div>

                        <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar">
                            {isLoading ? (
                                <div className="text-center text-sm text-slate-400 py-4">Memuat log...</div>
                            ) : logs.length === 0 ? (
                                <div className="text-center text-sm text-slate-400 py-10 font-medium">Log aktivitas kosong.</div>
                            ) : (
                                logs.map((log, index) => (
                                    <LogEntry key={index} time={log.time} user={log.user} action={log.action} type={log.type} />
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ========================================================= */}
            {/* MODAL 1: KONFIRMASI HAPUS LOG */}
            {/* ========================================================= */}
            {isLogModalOpen && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 transform transition-all duration-300 scale-100">
                        <div className="bg-red-50/70 px-6 py-5 border-b border-red-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-red-600">
                                <AlertTriangle size={20} className="shrink-0" />
                                <h3 className="font-black text-slate-900 text-lg tracking-tight">Konfirmasi Hapus Data</h3>
                            </div>
                            <button onClick={() => !isClearingLog && setIsLogModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-xl transition-all">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-6 md:p-8 text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
                                <Trash2 size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 tracking-tight mb-2">Kosongkan Riwayat Aktivitas?</h4>
                            <p className="text-sm text-slate-500 leading-relaxed font-medium px-2">
                                Tindakan ini akan menghapus <span className="text-red-600 font-bold">seluruh data Live Log</span> pengawasan di sebelah kanan secara permanen dari database.
                            </p>
                        </div>
                        <div className="px-6 pb-6 pt-2 flex gap-3">
                            <button disabled={isClearingLog} onClick={() => setIsLogModalOpen(false)} className="flex-1 px-4 py-3.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all text-sm uppercase">
                                Batal
                            </button>
                            <button disabled={isClearingLog} onClick={handleClearLog} className="flex-1 px-4 py-3.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/20 disabled:bg-red-400 flex items-center justify-center gap-2 text-sm uppercase">
                                {isClearingLog ? <><Loader2 size={16} className="animate-spin" /> Menghapus...</> : "Ya, Hapus"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ========================================================= */}
            {/* MODAL 2: KONFIRMASI HAPUS/RESET PESERTA UJIAN */}
            {/* ========================================================= */}
            {resetModalOpen && selectedSiswa && (
                <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl border border-slate-100 transform transition-all duration-300 scale-100">
                        <div className="bg-orange-50/70 px-6 py-5 border-b border-orange-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 text-orange-600">
                                <UserX size={20} className="shrink-0" />
                                <h3 className="font-black text-slate-900 text-lg tracking-tight">Keluarkan Peserta</h3>
                            </div>
                            <button onClick={() => !isResetting && setResetModalOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-xl transition-all">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-6 md:p-8 text-center">
                            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner">
                                <UserX size={32} />
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 tracking-tight mb-2">Reset {selectedSiswa.nama}?</h4>
                            <p className="text-sm text-slate-500 leading-relaxed font-medium px-2">
                                Peserta ini akan dikeluarkan dari ujian dan <span className="text-orange-600 font-bold">seluruh jawaban yang sudah diisi akan terhapus</span>. Peserta harus mengulang dari awal jika login kembali.
                            </p>
                        </div>
                        <div className="px-6 pb-6 pt-2 flex gap-3">
                            <button disabled={isResetting} onClick={() => setResetModalOpen(false)} className="flex-1 px-4 py-3.5 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all text-sm uppercase">
                                Batal
                            </button>
                            <button disabled={isResetting} onClick={handleResetPeserta} className="flex-1 px-4 py-3.5 rounded-xl font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-600/20 disabled:bg-orange-400 flex items-center justify-center gap-2 text-sm uppercase">
                                {isResetting ? <><Loader2 size={16} className="animate-spin" /> Mereset...</> : "Ya, Keluarkan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }: any) {
    const colorStyles = {
        blue: 'bg-blue-50 text-blue-600 border-blue-100',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        slate: 'bg-slate-50 text-slate-700 border-slate-200',
    };
    return (
        <div className={`p-6 rounded-2xl border shadow-sm flex items-center gap-4 ${colorStyles[color as keyof typeof colorStyles]}`}>
            <div className="p-3 bg-white rounded-xl shadow-sm"><Icon size={24} /></div>
            <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-0.5">{label}</p>
                <p className="text-2xl font-black leading-none">{value}</p>
            </div>
        </div>
    );
}

function LogEntry({ time, user, action, type }: any) {
    const types = {
        danger: 'text-red-600 bg-red-50 border-red-100',
        warning: 'text-orange-600 bg-orange-50 border-orange-100',
        success: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        info: 'text-blue-600 bg-blue-50 border-blue-100',
    };
    return (
        <div className="relative pl-4 border-l-2 border-slate-200 animate-in fade-in slide-in-from-left-2 duration-300 text-left">
            <div className={`absolute -left-[5px] top-0 w-2 h-2 rounded-full ${type === 'danger' ? 'bg-red-500' : type === 'warning' ? 'bg-orange-500' : type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
            <p className="text-[10px] font-bold text-slate-400 font-mono mb-1">{time}</p>
            <p className="text-sm font-bold text-slate-800">{user}</p>
            <div className={`mt-1.5 p-2 rounded-lg text-xs font-medium border ${types[type as keyof typeof types]}`}>{action}</div>
        </div>
    );
}