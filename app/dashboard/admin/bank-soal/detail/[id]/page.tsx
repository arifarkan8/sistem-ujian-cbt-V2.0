"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Edit, CheckCircle2, Clock, Hash, BookOpen, Loader2, Download } from 'lucide-react';

export default function DetailBankSoalPage() {
    const params = useParams();
    const idPaket = params.id;
    
    const [paket, setPaket] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!idPaket) return;
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch(`/api/admin/bank-soal/${idPaket}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const result = await res.json();
                if (res.ok) setPaket(result.data);
            } catch (error) {
                console.error("Error loading detail:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetail();
    }, [idPaket]);

    // FUNGSI BARU: EXPORT KE MICROSOFT WORD
    const handleExportWord = () => {
        if (!paket || !paket.soal || paket.soal.length === 0) {
            alert("Tidak ada soal untuk diekspor!");
            return;
        }

        // 1. Buat kerangka HTML standar yang bisa dibaca oleh MS Word
        let htmlContent = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>Naskah Soal ${paket.namaMapel}</title>
                <style>
                    body { font-family: 'Times New Roman', serif; font-size: 12pt; }
                    .header { text-align: center; margin-bottom: 24px; }
                    .title { font-size: 14pt; font-weight: bold; margin-bottom: 8px; }
                    .info-table { width: 100%; margin-bottom: 24px; border-collapse: collapse; }
                    .info-table td { padding: 4px; vertical-align: top; }
                    .soal-container { margin-bottom: 20px; text-align: justify; }
                    .opsi { margin-left: 24px; margin-top: 4px; }
                    .kunci { font-style: italic; color: #555; margin-top: 8px; margin-left: 24px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="title">NASKAH SOAL UJIAN</div>
                    <div>Sistem Ujian CBT - Tahun Ajaran 2026</div>
                    <hr style="border: 1px solid black; margin-top: 10px;">
                </div>
                
                <table class="info-table">
                    <tr>
                        <td width="20%"><b>Mata Pelajaran</b></td><td width="2%">:</td><td>${paket.namaMapel}</td>
                        <td width="20%"><b>Kode Paket</b></td><td width="2%">:</td><td>${paket.kodeMapel || "-"}</td>
                    </tr>
                    <tr>
                        <td><b>Guru Pengampu</b></td><td>:</td><td>${paket.guru?.nama || "-"}</td>
                        <td><b>Jumlah Soal</b></td><td>:</td><td>${paket.soal.length} Butir</td>
                    </tr>
                </table>
        `;

        // 2. Looping data soal dan gabungkan ke dalam HTML
        paket.soal.forEach((q: any, index: number) => {
            htmlContent += `
                <div class="soal-container">
                    <div><b>${index + 1}.</b> ${q.pertanyaan.replace(/\n/g, '<br>')}</div>
                    <div class="opsi">A. ${q.opsiA}</div>
                    <div class="opsi">B. ${q.opsiB}</div>
                    <div class="opsi">C. ${q.opsiC}</div>
                    <div class="opsi">D. ${q.opsiD}</div>
                    <div class="kunci">Kunci Jawaban: <b>${q.jawabanBenar}</b></div>
                </div>
            `;
        });

        htmlContent += `</body></html>`;

        // 3. Konversi HTML menjadi file .doc (Word)
        // \ufeff adalah BOM (Byte Order Mark) untuk memastikan karakter khusus (seperti simbol MTK) terbaca dengan benar
        const blob = new Blob(['\ufeff', htmlContent], {
            type: 'application/msword'
        });
        
        // 4. Proses memicu download file otomatis
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        // Buat nama file rapi (Contoh: Soal_Pemrograman_Web.doc)
        const safeName = paket.namaMapel.replace(/\s+/g, '_');
        link.download = `Soal_${safeName}.doc`;
        
        document.body.appendChild(link);
        link.click();
        
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-emerald-600 mb-2" size={32}/><p className="text-slate-500 font-medium">Memuat rincian paket soal...</p></div>;
    if (!paket) return <div className="p-20 text-center text-red-500 font-bold">Data paket soal tidak ditemukan.</div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                    <Link href="/dashboard/admin/bank-soal" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-4">
                        <ArrowLeft size={20} /> <span>Kembali</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Penilaian - {paket.namaMapel}</h1>
                    <p className="text-slate-500 mt-2 font-medium flex items-center gap-2">
                        <BookOpen size={18} /> Kode: {paket.kodeMapel || "-"} <span className="mx-2">•</span> {paket.guru?.nama || "Guru Belum Diatur"}
                    </p>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                    {/* TOMBOL DOWNLOAD WORD */}
                    <button onClick={handleExportWord} className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-sm shadow-indigo-600/20">
                        <Download size={18} /> <span>Download Word</span>
                    </button>

                    <Link href={`/dashboard/admin/bank-soal/edit/${paket.id}`}>
                        <button className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm shadow-emerald-600/20">
                            <Edit size={18} /> <span>Edit Paket</span>
                        </button>
                    </Link>
                </div>
            </div>

            {/* Info Summary Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center gap-y-6 shadow-sm">
                <div className="w-1/2 md:w-1/4 flex flex-col gap-1 md:border-r border-slate-100 px-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><Hash size={14} /> Total Soal</span>
                    <span className="text-2xl font-black text-slate-800">{paket.soal?.length || 0}<span className="text-sm font-medium text-slate-500 ml-1">Butir</span></span>
                </div>
                <div className="w-1/2 md:w-1/4 flex flex-col gap-1 md:border-r border-slate-100 px-4">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><CheckCircle2 size={14} /> KKM</span>
                    <span className="text-2xl font-black text-slate-800">75</span>
                </div>
                <div className="w-1/2 md:w-1/4 flex flex-col gap-1 border-r border-slate-100 px-4 mt-4 md:mt-0">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><Clock size={14} /> Waktu</span>
                    <span className="text-2xl font-black text-slate-800">90<span className="text-sm font-medium text-slate-500 ml-1">Menit</span></span>
                </div>
                <div className="w-1/2 md:w-1/4 flex flex-col gap-1 px-4 mt-4 md:mt-0">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</span>
                    <span className={`inline-flex items-center self-start px-3 py-1 rounded-full text-sm font-bold mt-1 ${paket.soal?.length > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {paket.soal?.length > 0 ? "Siap Uji" : "Draft"}
                    </span>
                </div>
            </div>

            {/* Question List UI */}
            <div className="space-y-6 mt-8">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Daftar Butir Soal</h2>
                
                {paket.soal?.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-500 font-medium">Belum ada butir soal di paket ini.</div>
                ) : (
                    paket.soal?.map((q: any, index: number) => {
                        const opsi = [
                            { id: 'A', teks: q.opsiA }, { id: 'B', teks: q.opsiB },
                            { id: 'C', teks: q.opsiC }, { id: 'D', teks: q.opsiD }
                        ];

                        return (
                            <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-4">
                                    <div className="bg-slate-100 text-slate-600 font-black px-3 py-1.5 rounded-lg text-sm">
                                        Soal No. {index + 1}
                                    </div>
                                </div>
                                <div className="mb-6 space-y-3">
                                    <p className="text-slate-900 font-medium leading-relaxed whitespace-pre-line">{q.pertanyaan}</p>
                                </div>
                                <div className="space-y-3">
                                    {opsi.map((opt) => {
                                        const isCorrect = opt.id === q.jawabanBenar;
                                        return (
                                            <div key={opt.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${isCorrect ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
                                                <div className={`font-black w-8 h-8 flex items-center justify-center rounded-lg shrink-0 ${isCorrect ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                                                    {opt.id}.
                                                </div>
                                                <div className="flex-1 mt-1 text-slate-900 font-medium">{opt.teks}</div>
                                                {isCorrect && (
                                                    <div className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full shrink-0 flex items-center gap-1">
                                                        <CheckCircle2 size={14} /> Kunci Jawaban
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}