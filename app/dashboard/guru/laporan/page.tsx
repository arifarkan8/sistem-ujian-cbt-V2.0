"use client";

import React, { useState, useMemo, useEffect } from "react";
import * as XLSX from "xlsx";
import { Users, Trophy, BarChart2, TrendingUp, Search, Trash2, Download, FileSpreadsheet, ChevronLeft } from "lucide-react";

// ==========================================
// 1. DEFINISI TIPE DATA (MENGHILANGKAN MERAH)
// ==========================================
interface Siswa {
    id: number | string;
    nis: string;
    nama: string;
    benar: number;
    salah: number;
    nilai: number;
    status: string;
}

interface SesiUjian {
    id: number | string;
    nama: string;
    kelas: string;
    mapel: string;
    peserta: string;
    rataRata: number;
    listSiswa: Siswa[];
}

interface StatSummaryProps {
    icon: React.ElementType;
    label: string;
    value: string | number;
    sub: string;
    color: "blue" | "amber" | "indigo" | "emerald";
}

// ==========================================
// 2. KOMPONEN STAT SUMMARY
// ==========================================
function StatSummary({ icon: Icon, label, value, sub, color }: StatSummaryProps) {
    const colors = {
        blue: "text-blue-600 bg-blue-50",
        amber: "text-amber-600 bg-amber-50",
        indigo: "text-indigo-600 bg-indigo-50",
        emerald: "text-emerald-600 bg-emerald-50",
    };

    return (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-start justify-center">
            <div className={`p-3 rounded-2xl w-fit mb-4 ${colors[color]}`}>
                <Icon size={24} strokeWidth={2} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{value}</h3>
            <p className="text-xs text-slate-500 font-medium mt-1 truncate">{sub}</p>
        </div>
    );
}

// ==========================================
// 3. KOMPONEN UTAMA PAGE
// ==========================================
export default function LaporanNilaiPage() {
    const [reportData, setReportData] = useState<SesiUjian[]>([]);
    const [selectedSesi, setSelectedSesi] = useState<SesiUjian | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedKelas, setSelectedKelas] = useState("Semua Kelas");
    const [viewMode, setViewMode] = useState<"rekap" | "detail">("rekap");
    const [isLoading, setIsLoading] = useState(false);

    // Fungsi untuk mengambil token (Sesuaikan dengan cara Anda menyimpan token)
    const getToken = () => {
        if (typeof window !== "undefined") {
            return localStorage.getItem("token"); // Ubah jika Anda pakai cookies/session
        }
        return null;
    };

    // --- FETCH DATA DARI API ---
    const fetchLaporan = async () => {
        setIsLoading(true);
        try {
            const token = getToken();
            const response = await fetch("/api/guru/laporan", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const result = await response.json();

            if (result.success) {
                setReportData(result.data);
            } else {
                console.error("Gagal mengambil data:", result.message);
            }
        } catch (error) {
            console.error("Error fetching laporan:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLaporan();
    }, []);

    // --- HAPUS DATA (RESET API) ---
    const handleKosongkanData = async () => {
        if (!confirm("Apakah Anda yakin ingin mengosongkan semua data ujian? Tindakan ini tidak dapat dibatalkan.")) return;

        try {
            const token = getToken();
            const response = await fetch("/api/guru/laporan/reset", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const result = await response.json();

            if (result.success) {
                alert("Semua data berhasil dikosongkan.");
                fetchLaporan(); // Reload data setelah dihapus
            } else {
                alert("Gagal mengosongkan data.");
            }
        } catch (error) {
            console.error("Error reset laporan:", error);
        }
    };

    // --- LOGIKA FILTER & STATISTIK ---
    const uniqueKelas = useMemo(() => {
        if (!reportData) return ["Semua Kelas"];
        const classes = new Set(reportData.map((item) => item.kelas));
        return ["Semua Kelas", ...Array.from(classes)];
    }, [reportData]);

    const filteredData = useMemo(() => {
        if (viewMode === "rekap") {
            return reportData.filter((s) => {
                const matchSearch =
                    s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    s.mapel.toLowerCase().includes(searchTerm.toLowerCase());
                const matchKelas = selectedKelas === "Semua Kelas" || s.kelas === selectedKelas;
                return matchSearch && matchKelas;
            });
        } else {
            if (!selectedSesi || !selectedSesi.listSiswa) return [];
            return selectedSesi.listSiswa.filter(
                (m) =>
                    m.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    m.nis.includes(searchTerm)
            );
        }
    }, [reportData, searchTerm, selectedKelas, viewMode, selectedSesi]);

    const dynamicStats = useMemo(() => {
        const total = filteredData.length;

        if (viewMode === "rekap") {
            // PERBAIKAN: Tegaskan ke TypeScript kalau ini adalah data SesiUjian[]
            const rekapData = filteredData as SesiUjian[];

            const highest = total > 0 ? Math.max(...rekapData.map((item) => item.rataRata || 0)) : 0;
            const average = total > 0 ? Number((rekapData.reduce((sum, item) => sum + (item.rataRata || 0), 0) / total).toFixed(1)) : 0;
            return { total, highest, average, passRate: "-" };
        } else {
            // Blok else punyamu yang sudah benar, kita rapikan sedikit variabelnya
            const siswaData = filteredData as Siswa[];

            const highest = total > 0 ? Math.max(...siswaData.map((item) => item.nilai || 0)) : 0;
            const average = total > 0 ? Number((siswaData.reduce((sum, item) => sum + (item.nilai || 0), 0) / total).toFixed(1)) : 0;
            const passCount = siswaData.filter((item) => (item.nilai || 0) >= 75).length;
            const passRate = total > 0 ? Math.round((passCount / total) * 100) : 0;
            return { total, highest, average, passRate: `${passRate}%` };
        }
    }, [filteredData, viewMode]);

    // --- EXPORT KE EXCEL ---
    const handleExportExcelAllGrades = () => {
        let masterDataSiswa: any[] = [];
        let counter = 1;

        reportData.forEach((sesi) => {
            if (sesi.listSiswa && sesi.listSiswa.length > 0) {
                sesi.listSiswa.forEach((siswa) => {
                    masterDataSiswa.push({
                        No: counter++,
                        "Nama Ujian": sesi.nama,
                        "Mata Pelajaran": sesi.mapel,
                        Kelas: sesi.kelas,
                        NIS: siswa.nis,
                        "Nama Siswa": siswa.nama,
                        Benar: siswa.benar,
                        Salah: siswa.salah,
                        "Nilai Akhir": siswa.nilai,
                        "Status Kelulusan": siswa.status,
                    });
                });
            }
        });

        if (masterDataSiswa.length === 0) {
            alert("Belum ada data siswa untuk diunduh!");
            return;
        }

        const worksheetAll = XLSX.utils.json_to_sheet(masterDataSiswa);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheetAll, "Semua Nilai Siswa");
        XLSX.writeFile(workbook, `Laporan_Nilai_Total_Guru_${new Date().toISOString().split("T")[0]}.xlsx`);
    };

    const handleExportExcel = () => {
        const date = new Date().toISOString().split("T")[0];

        if (viewMode === "rekap") {
            const dataToExport = reportData.map((s, idx) => ({
                No: idx + 1,
                "Nama Ujian": s.nama || "-",
                Kelas: s.kelas || "-",
                "Mata Pelajaran": s.mapel || "-",
                "Jumlah Peserta": s.peserta || 0,
                "Rata-rata Nilai": s.rataRata || 0,
            }));
            const worksheet = XLSX.utils.json_to_sheet(dataToExport);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Ujian");
            XLSX.writeFile(workbook, `Rekap_Ujian_${date}.xlsx`);
        } else {
            if (!selectedSesi || !selectedSesi.listSiswa || selectedSesi.listSiswa.length === 0) return;
            const dataToExport = (filteredData as Siswa[]).map((siswa, index) => ({
                No: index + 1,
                NIS: siswa.nis || "-",
                "Nama Peserta": siswa.nama || "-",
                "Jawaban Benar": siswa.benar ?? 0,
                "Jawaban Salah": siswa.salah ?? 0,
                "Nilai Akhir": siswa.nilai ?? 0,
                Status: siswa.status || "-",
            }));

            const worksheet = XLSX.utils.json_to_sheet(dataToExport);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Nilai Siswa");
            XLSX.writeFile(workbook, `Nilai_${selectedSesi.kelas}_${selectedSesi.nama}_${date}.xlsx`);
        }
    };

    return (
        <div className="p-6 md:p-10 space-y-8 bg-slate-50 min-h-screen">
            {/* Header & Tombol Aksi */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Rekap Laporan Nilai</h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        {viewMode === "rekap"
                            ? "Kelola, lihat detail, dan unduh hasil rekapitulasi nilai ujian siswa."
                            : `Melihat rincian nilai untuk kelas ${selectedSesi?.kelas} pada mata pelajaran ${selectedSesi?.mapel}`}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {viewMode === "rekap" && (
                        <>
                            <button
                                onClick={handleKosongkanData}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-bold transition-all"
                            >
                                <Trash2 size={18} />
                                Kosongkan Data
                            </button>
                            <button
                                onClick={handleExportExcelAllGrades}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-sm"
                            >
                                <FileSpreadsheet size={18} />
                                Download Semua Nilai Siswa
                            </button>
                            <button
                                onClick={handleExportExcel}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-sm"
                            >
                                <Download size={18} />
                                Download Rekap Global
                            </button>
                        </>
                    )}

                    {viewMode === "detail" && (
                        <>
                            <button
                                onClick={() => {
                                    setViewMode("rekap");
                                    setSelectedSesi(null);
                                    setSearchTerm("");
                                }}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold transition-all"
                            >
                                <ChevronLeft size={18} />
                                Kembali ke Rekap
                            </button>
                            <button
                                onClick={handleExportExcel}
                                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-sm"
                            >
                                <Download size={18} />
                                Download Nilai Kelas
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Kartu Statistik */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatSummary icon={Users} label="TOTAL UJIAN" value={dynamicStats.total} sub="Paket ujian terbit" color="blue" />
                <StatSummary icon={Trophy} label="RATA-RATA TERTINGGI" value={dynamicStats.highest} sub="Pencapaian terbaik" color="amber" />
                <StatSummary icon={BarChart2} label="RATA-RATA GLOBAL" value={dynamicStats.average} sub="Nilai rata-rata" color="indigo" />
                <StatSummary icon={TrendingUp} label="PERSENTASE KELULUSAN" value={dynamicStats.passRate} sub="Standar KKM: 75" color="emerald" />
            </div>

            {/* Box Utama (Search, Filter, Table) */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">

                {/* Kontrol Pencarian yang Nyatu dengan Background Putih */}
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-[400px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder={viewMode === "rekap" ? "Cari nama ujian..." : "Cari nama siswa atau NIS..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-700 font-medium placeholder:font-normal"
                        />
                    </div>

                    {viewMode === "rekap" && (
                        <div className="w-full md:w-64">
                            <select
                                value={selectedKelas}
                                onChange={(e) => setSelectedKelas(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 outline-none focus:border-indigo-500 text-slate-700 font-medium cursor-pointer appearance-none"
                            >
                                {uniqueKelas.map((kelas, idx) => (
                                    <option key={idx} value={kelas}>{kelas}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Tabel Data */}
                <div className="overflow-x-auto p-2">
                    {isLoading ? (
                        <div className="py-20 text-center text-slate-500 font-medium">Memuat data...</div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    {viewMode === "rekap" ? (
                                        <>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">NO</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">NAMA UJIAN</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">KELAS</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">MATA PELAJARAN</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">PESERTA</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">RATA-RATA</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-right">AKSI</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">NO</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">PESERTA</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">KELAS</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">BENAR</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">SALAH</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">NILAI AKHIR</th>
                                            <th className="py-4 px-6 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest text-center">STATUS</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="py-10 text-center text-slate-500 font-medium">
                                            Tidak ada data ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((item: any, index) => (
                                        <tr key={item.id || index} className="hover:bg-slate-50/50 transition-colors group">
                                            {viewMode === "rekap" ? (
                                                <>
                                                    <td className="py-5 px-6 text-center font-bold text-slate-500 text-sm">{index + 1}</td>
                                                    <td className="py-5 px-6 font-bold text-slate-800">{item.nama}</td>
                                                    <td className="py-5 px-6 text-center font-bold text-slate-600 text-sm">{item.kelas}</td>
                                                    <td className="py-5 px-6 text-center font-medium text-slate-600">{item.mapel}</td>
                                                    <td className="py-5 px-6 text-center font-bold text-slate-700">{item.peserta}</td>
                                                    <td className="py-5 px-6 text-center font-black text-blue-600 text-lg">{item.rataRata}</td>
                                                    <td className="py-5 px-6 text-right">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedSesi(item);
                                                                setViewMode("detail");
                                                            }}
                                                            className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-bold text-sm transition-colors"
                                                        >
                                                            Lihat Detail &gt;
                                                        </button>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="py-5 px-6 text-center font-bold text-slate-500 text-sm">{index + 1}</td>
                                                    <td className="py-5 px-6">
                                                        <p className="font-bold text-slate-800">{item.nama}</p>
                                                        <p className="text-xs text-slate-500 mt-0.5 font-mono">{item.nis}</p>
                                                    </td>
                                                    <td className="py-5 px-6 text-center font-bold text-slate-600 text-sm">{selectedSesi?.kelas}</td>
                                                    <td className="py-5 px-6 text-center font-bold text-emerald-600">{item.benar}</td>
                                                    <td className="py-5 px-6 text-center font-bold text-rose-500">{item.salah}</td>
                                                    <td className="py-5 px-6 text-center font-black text-slate-900 text-lg">{item.nilai}</td>
                                                    <td className="py-5 px-6 text-center">
                                                        <span className={`px-3 py-1 rounded-md border text-xs font-bold ${item.status === "LULUS"
                                                            ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                                            : "bg-rose-50 text-rose-600 border-rose-200"
                                                            }`}
                                                        >
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Rumus Footer - Dibuat dengan Tailwind agar mirip Render Equation (Tanpa Library) */}
                {viewMode === "rekap" && filteredData.length > 0 && (
                    <div className="bg-slate-50/50 border-t border-slate-100 p-8 flex flex-col items-center justify-center">
                        <p className="text-xs text-slate-400 italic mb-2">Nilai dihitung otomatis menggunakan rumus:</p>
                        <div className="flex items-center text-blue-600 font-serif text-lg tracking-wide">
                            <span className="italic mr-3">Skor = </span>
                            <div className="flex flex-col items-center">
                                <span className="border-b border-blue-600 px-3 pb-1 text-sm font-medium">Total Benar</span>
                                <span className="px-3 pt-1 text-sm font-medium">Total Soal</span>
                            </div>
                            <span className="ml-3">&times; 100</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}