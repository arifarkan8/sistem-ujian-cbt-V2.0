'use client';

import React, { useState, useEffect } from 'react';
import { Users, Database, Activity, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function GuruDashboardHome() {
    const [stats, setStats] = useState({
        totalSiswa: 0,
        bankSoal: 0,
        sedangUjian: 0,
        selesaiUjian: 0
    });

    const [schedules, setSchedules] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // PERBAIKAN 1: Ganti 'cbt_token' menjadi 'token' agar sinkron dengan layout dan login
                const token = localStorage.getItem('token');

                const res = await fetch('/api/guru/dashboard', {
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    // PERBAIKAN 2: Tambahkan no-store agar Next.js tidak nge-cache request lama
                    cache: 'no-store'
                });

                if (res.ok) {
                    const data = await res.json();

                    setStats({
                        totalSiswa: data.totalSiswa || 0,
                        bankSoal: data.totalBankSoal || 0,
                        sedangUjian: data.activeUjian || 0,
                        selesaiUjian: data.selesaiToday || 0
                    });

                    setSchedules(data.sessions || []);
                    setLogs(data.logs || []);
                } else {
                    console.error("Gagal fetch API, status:", res.status);
                }
            } catch (error) {
                console.error("Gagal mengambil data dashboard:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const todayFormatted = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-3 text-slate-500">
                <Loader2 size={32} className="animate-spin text-purple-600" />
                <p className="font-bold">Memuat dashboard...</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <header className="mb-10">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard Pusat</h1>
                <p className="text-slate-500 mt-2 font-medium">Selamat datang, pantau aktivitas sistem ujian secara real-time.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard icon={Users} title="Total Siswa" value={stats.totalSiswa} color="purple" subtitle="Terdaftar di sistem" />
                <StatCard icon={Database} title="Bank Soal" value={stats.bankSoal} color="violet" subtitle="Mata pelajaran aktif" />
                <StatCard icon={Activity} title="Sedang Ujian" value={stats.sedangUjian} color="fuchsia" subtitle="Sesi aktif saat ini" />
                <StatCard icon={CheckCircle2} title="Selesai Ujian" value={stats.selesaiUjian} color="slate" subtitle="Ujian hari ini" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* JADWAL UJIAN DINAMIS */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h2 className="font-bold text-slate-800">Jadwal Ujian Hari Ini</h2>
                        <span className="text-xs font-bold bg-purple-100 text-purple-700 px-3 py-1 rounded-full uppercase tracking-wider">
                            {todayFormatted}
                        </span>
                    </div>
                    <div className="p-6 flex-1">
                        <div className="space-y-4">
                            {schedules.length === 0 ? (
                                <div className="text-center py-8 text-slate-400 font-medium">
                                    Tidak ada jadwal ujian yang terdaftar untuk hari ini.
                                </div>
                            ) : (
                                schedules.map((item) => (
                                    <ScheduleItem
                                        key={item.id}
                                        mapel={item.mapel}
                                        waktu={item.waktu}
                                        status={item.status}
                                        token={item.token}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* PERINGATAN SISTEM DINAMIS */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                        <h2 className="font-bold text-slate-800">Peringatan Sistem</h2>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between">
                        <div className="space-y-5">
                            {logs.length === 0 ? (
                                <div className="text-center py-8 text-slate-400 text-sm font-medium">
                                    Sistem terpantau aman. Belum ada aktivitas yang terekam.
                                </div>
                            ) : (
                                // KODE BARU YANG AMAN
                                logs.map((log) => {
                                    // Kita buat penampung teks yang aman. 
                                    // Ambil dari log.pesan, kalau kosong ambil log.aktivitas, kalau kosong juga kasih string default.
                                    const isiPesan = log.pesan || log.aktivitas || "Aktivitas tidak diketahui";
                                    const namaSiswa = log.siswa || log.user?.nama || "Sistem"; // Jaga-jaga kalau siswa juga undefined

                                    return (
                                        <LogItem
                                            key={log.id}
                                            siswa={namaSiswa}
                                            pesan={isiPesan}
                                            waktu={log.waktu}
                                            isWarning={isiPesan.toLowerCase().includes('peringatan')}
                                        />
                                    );
                                })
                            )}
                        </div>
                        <Link href="/dashboard/guru/monitoring" className="block mt-6">
                            <button className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 text-sm font-semibold rounded-xl border border-slate-200 transition-colors">
                                Lihat Monitoring Selengkapnya
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- KOMPONEN PEMBANTU ---
function StatCard({ icon: Icon, title, value, color, subtitle }: any) {
    const colorClasses = {
        purple: 'bg-purple-50 text-purple-600',
        violet: 'bg-violet-50 text-violet-600',
        fuchsia: 'bg-fuchsia-50 text-fuchsia-600',
        slate: 'bg-slate-50 text-slate-600',
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4">
            <div className={`p-4 rounded-xl ${colorClasses[color as keyof typeof colorClasses]}`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm font-bold text-slate-500 mb-1">{title}</p>
                <h3 className="text-2xl font-black text-slate-900">{value}</h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">{subtitle}</p>
            </div>
        </div>
    );
}

function ScheduleItem({ mapel, waktu, status, token }: any) {
    const isRunning = status === 'Berjalan';
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors gap-4">
            <div>
                <h4 className="font-bold text-slate-800">{mapel}</h4>
                <p className="text-xs text-slate-500 font-medium mt-1">{waktu}</p>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="text-left sm:text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Token Aktif</p>
                    <p className="font-mono font-bold text-slate-800">{token}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${isRunning ? 'bg-purple-100 text-purple-700 animate-pulse' : 'bg-slate-100 text-slate-500'}`}>
                    {status}
                </span>
            </div>
        </div>
    );
}

function LogItem({ siswa, pesan, waktu, isWarning }: any) {
    return (
        <div className="flex items-start gap-3">
            <AlertCircle size={16} className={`mt-0.5 shrink-0 ${isWarning ? 'text-red-500' : 'text-blue-500'}`} />
            <div>
                <p className="text-sm font-bold text-slate-800">{siswa}</p>
                <p className={`text-xs my-0.5 font-medium ${isWarning ? 'text-red-600' : 'text-slate-600'}`}>{pesan}</p>
                <p className="text-[10px] text-slate-400 font-medium">{waktu}</p>
            </div>
        </div>
    );
}