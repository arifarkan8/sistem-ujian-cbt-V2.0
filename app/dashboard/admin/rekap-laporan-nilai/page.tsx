"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Download, Eye, FileSpreadsheet, Loader2 } from 'lucide-react';

export default function RekapLaporanNilaiPage() {
    const [reports, setReports] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchReports = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch('/api/admin/rekap-nilai', { headers: { "Authorization": `Bearer ${token}` }});
                const result = await res.json();
                if (result.success) setReports(result.data);
            } catch (error) {
                console.error("Gagal load rekap");
            } finally {
                setIsLoading(false);
            }
        };
        fetchReports();
    }, []);

    // 1. Fungsi Export Global (Tombol Atas)
    const exportGlobalExcel = () => {
        let table = `<table border="1">
            <thead>
                <tr style="background-color: #f1f5f9; font-weight: bold;">
                    <th>No</th><th>Nama Ujian</th><th>Kelas</th><th>Mata Pelajaran</th><th>Peserta Ujian</th><th>Rata-rata Kelas</th>
                </tr>
            </thead>
            <tbody>`;
        
        reports.forEach((row, idx) => {
            table += `<tr><td>${idx + 1}</td><td>${row.nama}</td><td>${row.kelas}</td><td>${row.mapel}</td><td>${row.peserta}</td><td>${row.rataRata}</td></tr>`;
        });
        table += `</tbody></table>`;

        triggerDownload(table, "Rekap_Global_Ujian");
    };

    // 2. Fungsi Export Detail Per Siswa (Tombol Aksi di Baris)
    const downloadDetailExcel = async (idSesi: number, namaMapel: string, namaUjian: string) => {
        try {
            const token = localStorage.getItem("cbt_token");
            // Tarik data detail diam-diam dari API
            const res = await fetch(`/api/admin/rekap-nilai/${idSesi}`, { headers: { "Authorization": `Bearer ${token}` }});
            const result = await res.json();
            
            if (result.success && result.data) {
                const dataUjian = result.data;
                let table = `<table border="1"><thead>
                    <tr><th colspan="6" style="font-size:16px; font-weight:bold;">Hasil Ujian: ${namaUjian} - ${namaMapel}</th></tr>
                    <tr style="background-color: #f1f5f9; font-weight: bold;"><th>No</th><th>Nama Peserta</th><th>Benar</th><th>Salah</th><th>Nilai Akhir</th><th>Status</th></tr>
                </thead><tbody>`;
                
                if (!dataUjian.nilai || dataUjian.nilai.length === 0) {
                    table += `<tr><td colspan="6">Belum ada siswa yang mengerjakan ujian ini.</td></tr>`;
                } else {
                    dataUjian.nilai.forEach((n: any, idx: number) => {
                        const nilaiAkhir = n.nilaiAkhir ?? n.nilai ?? 0;
                        const benar = n.benar ?? n.jumlahBenar ?? 0;
                        const salah = n.salah ?? n.jumlahSalah ?? 0;
                        const status = nilaiAkhir >= 75 ? "Lulus" : "Remedial";
                        
                        table += `<tr><td>${idx + 1}</td><td>${n.siswa?.nama || '-'}</td><td>${benar}</td><td>${salah}</td><td>${nilaiAkhir}</td><td>${status}</td></tr>`;
                    });
                }
                table += `</tbody></table>`;
                triggerDownload(table, `Hasil_${namaMapel.replace(/\s+/g, '_')}`);
            } else {
                alert("Gagal mengambil data detail untuk Excel");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan saat download Excel");
        }
    };

    // Fungsi Trigger File
    const triggerDownload = (tableHtml: string, filename: string) => {
        const htmlTemplate = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"></head><body>${tableHtml}</body></html>`;
        const blob = new Blob([htmlTemplate], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${filename}.xls`; a.click();
        URL.revokeObjectURL(url);
    };

    const filteredReports = reports.filter(r => r.nama?.toLowerCase().includes(searchTerm.toLowerCase()) || r.mapel?.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Rekap Laporan Nilai</h1>
                <p className="text-slate-600 mt-1">Kelola, lihat detail, dan unduh hasil rekapitulasi nilai ujian siswa.</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <div className="relative w-full sm:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-5 w-5 text-slate-400" /></div>
                    <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Cari laporan ujian..." />
                </div>
                <button onClick={exportGlobalExcel} className="flex items-center justify-center w-full sm:w-auto px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium rounded-lg transition-colors bg-white shadow-sm">
                    <Download className="h-5 w-5 mr-2" /> Download Rekap Global
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900">No</th><th className="py-4 px-6 font-semibold text-sm text-slate-900">Nama Ujian</th><th className="py-4 px-6 font-semibold text-sm text-slate-900">Kelas</th><th className="py-4 px-6 font-semibold text-sm text-slate-900">Mata Pelajaran</th><th className="py-4 px-6 font-semibold text-sm text-slate-900">Peserta</th><th className="py-4 px-6 font-semibold text-sm text-slate-900">Rata-rata</th><th className="py-4 px-6 font-semibold text-sm text-slate-900 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {isLoading ? <tr><td colSpan={7} className="py-8 text-center"><Loader2 className="animate-spin inline text-emerald-600"/></td></tr> : null}
                            {!isLoading && filteredReports.length === 0 ? <tr><td colSpan={7} className="py-8 text-center text-slate-500">Tidak ada rekap ujian</td></tr> : null}
                            {!isLoading && filteredReports.map((report, index) => (
                                <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-600">{index + 1}</td>
                                    <td className="py-4 px-6 text-sm font-bold text-slate-900">{report.nama}</td>
                                    <td className="py-4 px-6 text-sm text-slate-900">{report.kelas}</td>
                                    <td className="py-4 px-6 text-sm text-slate-900">{report.mapel}</td>
                                    <td className="py-4 px-6 text-sm text-slate-900">{report.peserta}</td>
                                    <td className="py-4 px-6 text-sm"><span className={`font-bold ${report.rataRata >= 75 ? 'text-emerald-600' : 'text-red-600'}`}>{report.rataRata}</span></td>
                                    <td className="py-4 px-6 text-sm text-center">
                                        <div className="flex justify-center items-center space-x-2">
                                            <Link href={`/dashboard/admin/rekap-laporan-nilai/detail/${report.id}`}>
                                                <button className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="Lihat Detail"><Eye className="h-4 w-4" /></button>
                                            </Link>
                                            <button onClick={() => downloadDetailExcel(report.id, report.mapel, report.nama)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Download Excel Siswa">
                                                <FileSpreadsheet className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}