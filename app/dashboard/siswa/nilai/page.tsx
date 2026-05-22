"use client";

import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, TrendingUp, Award, BookOpenCheck, Loader2 } from 'lucide-react';

export default function RangkumanNilaiPage() {
    const [gradeData, setGradeData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        const fetchNilai = async () => {
            try {
                // Ambil token dari local storage
                const token = localStorage.getItem("cbt_token");
                if (!token) {
                    setErrorMsg("Sesi Anda telah berakhir, silakan login kembali.");
                    setIsLoading(false);
                    return;
                }

                // Sertakan token di header Authorization sesuai permintaan API
                const res = await fetch('/api/siswa/nilai', {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });
                
                const result = await res.json();
                
                if (res.ok && result.grades) {
                    setGradeData(result.grades);
                } else {
                    setErrorMsg(result.message || "Gagal mengambil data nilai");
                }
            } catch (error) {
                console.error("Gagal mengambil data nilai:", error);
                setErrorMsg("Terjadi kesalahan jaringan.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchNilai();
    }, []);

    // Hitung rata-rata keseluruhan dengan aman
    const totalAverage = gradeData.length > 0 
        ? gradeData.reduce((acc, curr) => acc + curr.nilai, 0) / gradeData.length 
        : 0;

    return (
        <div className="max-w-5xl mx-auto pb-10">
            <header className="mb-10">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight text-balance">Rangkuman Nilai</h1>
                <p className="text-slate-500 mt-2 font-medium">Laporan hasil evaluasi pembelajaran seluruh mata pelajaran.</p>
            </header>

            {errorMsg ? (
                <div className="p-4 mb-8 bg-red-50 text-red-600 rounded-xl border border-red-200 font-medium">
                    {errorMsg}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                    <StatCard
                        icon={TrendingUp}
                        label="Rata-rata Nilai"
                        value={isLoading ? "-" : totalAverage.toFixed(2)}
                        color="blue"
                    />
                    <StatCard
                        icon={BookOpenCheck}
                        label="Ujian Diselesaikan"
                        value={isLoading ? "-" : gradeData.length.toString()}
                        color="green"
                    />
                    <StatCard
                        icon={Award}
                        label="Predikat Akademik"
                        value={isLoading ? "-" : (totalAverage >= 85 ? "Sangat Baik" : totalAverage >= 70 ? "Baik" : totalAverage > 0 ? "Cukup" : "-")}
                        color="orange"
                    />
                </div>
            )}

            <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                            <tr className="bg-slate-900 text-white text-[11px] uppercase tracking-[0.15em]">
                                <th className="py-5 px-6 font-bold w-20 text-center">No</th>
                                <th className="py-5 px-6 font-bold">Mata Pelajaran</th>
                                <th className="py-5 px-6 font-bold text-center text-green-400">Jwb Benar</th>
                                <th className="py-5 px-6 font-bold text-center text-red-400">Jwb Salah</th>
                                <th className="py-5 px-6 font-bold text-center">Keterangan</th>
                                <th className="py-5 px-6 font-bold text-center bg-blue-600">Nilai Akhir</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-slate-500 font-medium">
                                        <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                                        Memuat data nilai...
                                    </td>
                                </tr>
                            ) : gradeData.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-slate-500 font-medium">
                                        Belum ada data nilai ujian untuk Anda.
                                    </td>
                                </tr>
                            ) : (
                                gradeData.map((item, index) => (
                                    <tr key={item.id || index} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="py-4 px-6 text-center text-slate-400 font-medium text-sm">
                                            {(index + 1).toString().padStart(2, '0')}
                                        </td>
                                        <td className="py-4 px-6">
                                            <span className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors uppercase">
                                                {item.mapel}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-center text-sm font-semibold text-green-600">
                                            {item.benar}
                                        </td>
                                        <td className="py-4 px-6 text-center text-sm font-semibold text-red-500">
                                            {item.salah}
                                        </td>
                                        <td className="py-4 px-6 text-center">
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.status === 'LULUS' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-center bg-blue-50/50">
                                            <span className="text-base font-black text-blue-700">
                                                {item.nilai ? item.nilai.toFixed(2) : '0.00'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-8 p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-4">
                <div className="p-2 bg-blue-100 rounded-lg text-blue-600 shrink-0">
                    <FileSpreadsheet size={20} />
                </div>
                <p className="text-xs text-blue-800/70 leading-relaxed">
                    <strong>Catatan:</strong> Nilai yang ditampilkan adalah nilai hasil sinkronisasi terakhir oleh sistem. Jika terdapat perbedaan nilai, silakan hubungi Guru mata pelajaran yang bersangkutan.
                </p>
            </div>
        </div>
    );
}

// Komponen Card Statistik
function StatCard({ icon: Icon, label, value, color }: { icon: any, label: string, value: string, color: 'blue' | 'green' | 'orange' }) {
    const colors = {
        blue: 'bg-blue-50 text-blue-600 border-blue-100',
        green: 'bg-green-50 text-green-600 border-green-100',
        orange: 'bg-orange-50 text-orange-600 border-orange-100',
    };

    return (
        <div className={`p-6 rounded-[1.5rem] border ${colors[color]} shadow-sm`}>
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-white shadow-sm`}>
                    <Icon size={24} />
                </div>
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-0.5">{label}</p>
                    <p className="text-2xl font-black">{value}</p>
                </div>
            </div>
        </div>
    );
}