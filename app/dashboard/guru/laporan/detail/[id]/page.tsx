"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Download, Users, Trophy, TrendingUp, CheckCircle, Loader2 } from 'lucide-react';

export default function LaporanDetailGuruPage() {
    const params = useParams();
    const idSesi = params.id;

    const [dataUjian, setDataUjian] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const token = localStorage.getItem("cbt_token");
                // PATH API SUDAH DIGANTI KE GURU
                const res = await fetch(`/api/guru/laporan/${idSesi}`, { headers: { "Authorization": `Bearer ${token}` }});
                const result = await res.json();
                if (result.success) setDataUjian(result.data);
            } catch (error) {
                console.error("Gagal muat detail", error);
            } finally {
                setIsLoading(false);
            }
        };
        if (idSesi) fetchDetail();
    }, [idSesi]);

    const exportToExcel = () => {
        if (!dataUjian) return;
        let table = `<table border="1"><thead>
            <tr><th colspan="6" style="font-size:16px; font-weight:bold;">Hasil Ujian: ${dataUjian.namaUjian} - ${dataUjian.mapel?.namaMapel}</th></tr>
            <tr style="background-color: #f1f5f9; font-weight: bold;"><th>No</th><th>Nama Peserta</th><th>Benar</th><th>Salah</th><th>Nilai Akhir</th><th>Status</th></tr>
        </thead><tbody>`;
        
        if (!dataUjian.nilai || dataUjian.nilai.length === 0) {
            table += `<tr><td colspan="6">Belum ada siswa yang menyelesaikan ujian ini.</td></tr>`;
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

        const htmlTemplate = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"></head><body>${table}</body></html>`;
        const blob = new Blob([htmlTemplate], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `Hasil_Ujian_${dataUjian.mapel?.namaMapel?.replace(/\s+/g, '_') || 'Detail'}.xls`; a.click();
        URL.revokeObjectURL(url);
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-emerald-600 mb-2" size={32}/><p className="text-slate-500">Memuat rincian...</p></div>;
    if (!dataUjian) return <div className="p-20 text-center text-red-500 font-bold">Data ujian tidak ditemukan.</div>;

    const kkm = 75; 
    const pesertaHadir = dataUjian.nilai?.length || 0;
    const totalSiswaKelas = dataUjian.kelas?.siswa?.length || 0;
    
    const arrayNilai = pesertaHadir > 0 ? dataUjian.nilai.map((n:any) => n.nilaiAkhir ?? n.nilai ?? 0) : [0];
    const nilaiTertinggi = Math.max(...arrayNilai);
    const rataRata = pesertaHadir > 0 ? arrayNilai.reduce((a:number, b:number) => a + b, 0) / pesertaHadir : 0;
    const lulus = arrayNilai.filter((n:number) => n >= kkm).length;
    const persentaseLulus = pesertaHadir > 0 ? (lulus / pesertaHadir) * 100 : 0;

    return (
        <div className="p-6">
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center">
                    {/* LINK KEMBALI SUDAH DIGANTI KE GURU */}
                    <Link href="/dashboard/guru/laporan">
                        <button className="mr-4 p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"><ArrowLeft className="h-5 w-5" /></button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Detail Laporan Hasil Ujian</h1>
                        <p className="text-slate-600 mt-1">{dataUjian.namaUjian} - {dataUjian.mapel?.namaMapel}</p>
                    </div>
                </div>
                <button onClick={exportToExcel} className="flex items-center justify-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors shadow-sm shrink-0">
                    <Download className="h-5 w-5 mr-2" /> Ekspor ke Excel
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg mr-4"><Users className="h-6 w-6" /></div>
                    <div><p className="text-sm font-semibold text-slate-600">Kehadiran</p><p className="text-2xl font-bold text-slate-900">{pesertaHadir}<span className="text-sm font-medium text-slate-500">/{totalSiswaKelas}</span></p></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center">
                    <div className="p-3 bg-amber-100 text-amber-600 rounded-lg mr-4"><Trophy className="h-6 w-6" /></div>
                    <div><p className="text-sm font-semibold text-slate-600">Nilai Tertinggi</p><p className="text-2xl font-bold text-slate-900">{nilaiTertinggi}</p></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center">
                    <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg mr-4"><TrendingUp className="h-6 w-6" /></div>
                    <div><p className="text-sm font-semibold text-slate-600">Rata-rata Kelas</p><p className="text-2xl font-bold text-slate-900">{rataRata.toFixed(1)}</p></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex items-center">
                    <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg mr-4"><CheckCircle className="h-6 w-6" /></div>
                    <div><p className="text-sm font-semibold text-slate-600">Kelulusan (KKM: {kkm})</p><p className="text-2xl font-bold text-slate-900">{persentaseLulus.toFixed(0)}%</p></div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900">Nama Peserta</th>
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900 text-center">Benar</th>
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900 text-center">Salah</th>
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900 text-center">Nilai</th>
                                <th className="py-4 px-6 font-semibold text-sm text-slate-900 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {dataUjian.nilai?.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-slate-500">Belum ada siswa yang menyelesaikan ujian ini.</td></tr>}
                            {dataUjian.nilai?.map((student: any) => {
                                const nilaiAkhir = student.nilaiAkhir ?? student.nilai ?? 0;
                                const benar = student.benar ?? student.jumlahBenar ?? 0;
                                const salah = student.salah ?? student.jumlahSalah ?? 0;

                                return (
                                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="py-4 px-6 text-sm font-bold text-slate-900">{student.siswa?.nama || "-"}</td>
                                        <td className="py-4 px-6 text-sm text-slate-600 text-center">{benar}</td>
                                        <td className="py-4 px-6 text-sm text-slate-600 text-center">{salah}</td>
                                        <td className="py-4 px-6 text-sm font-bold text-slate-900 text-center">{nilaiAkhir}</td>
                                        <td className="py-4 px-6 text-sm text-center">
                                            {nilaiAkhir >= kkm ? (
                                                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">Lulus</span>
                                            ) : (
                                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full border border-red-200">Remedial</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}