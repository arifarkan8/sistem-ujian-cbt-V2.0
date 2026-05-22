"use client";

import React, { useState, useEffect } from 'react';
import mammoth from 'mammoth';
import {
    Database, FileText, FileSpreadsheet, UploadCloud, CheckCircle2, 
    Hash, Info, Table as TableIcon, List, Download
} from 'lucide-react';
import Link from 'next/link';

interface KunciPreview {
    no: string;
    jawaban: string;
    skor: string;
}

export default function BankSoalKunciPage() {
    const [kodeUjian, setKodeUjian] = useState('');
    const [excelData, setExcelData] = useState('');
    const [wordFile, setWordFile] = useState<File | null>(null);
    const [previewKunci, setPreviewKunci] = useState<KunciPreview[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    // MENGATASI MASALAH 3: Membuang Header (Judul Kolom) dari Excel
    useEffect(() => {
        if (!excelData.trim()) { setPreviewKunci([]); return; }
        
        const rows = excelData.trim().split('\n');
        const parsed = rows.map(row => {
            const cols = row.split('\t');
            return { 
                no: cols[0]?.trim() || '', 
                jawaban: cols[1]?.trim() || '', 
                skor: cols[2]?.trim() || '1' 
            };
        }).filter(item => {
            // Hanya ambil baris yang kolom 'no'-nya adalah angka (membuang teks "Nomer")
            return item.no !== '' && !isNaN(parseInt(item.no));
        });

        setPreviewKunci(parsed);
    }, [excelData]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) setWordFile(e.target.files[0]);
    };

    // MENGATASI MASALAH 1 & 2: Parser Cerdas untuk File Word
    const handleImport = async () => {
        if (!kodeUjian || previewKunci.length === 0) {
            alert("Harap isi Kode Ujian dan pastikan data Excel sudah di-paste!");
            return;
        }
        if (!wordFile) {
            alert("Harap upload dokumen soal (.docx) terlebih dahulu!");
            return;
        }

        setIsLoading(true);

        try {
            // 1. Ekstrak teks mentah dari Word
            const arrayBuffer = await wordFile.arrayBuffer();
            const resultDocx = await mammoth.extractRawText({ arrayBuffer });
            
            // Bersihkan baris kosong
            const lines = resultDocx.value.split('\n').map(l => l.trim()).filter(l => l !== "");

            // 2. Mesin Pemisah Pertanyaan dan Opsi (A, B, C, D)
            const parsedQuestions: any[] = [];
            let currentQuestion: any = null;

            for (const line of lines) {
                // Deteksi nomor soal (Contoh: "1. " atau "12. ")
                if (/^\d+\./.test(line)) {
                    if (currentQuestion) parsedQuestions.push(currentQuestion);
                    currentQuestion = {
                        // Membuang angka dan titik di depan agar database rapi (Contoh: "1. HTML..." jadi "HTML...")
                        pertanyaan: line.replace(/^\d+\.\s*/, ''),
                        opsiA: '', opsiB: '', opsiC: '', opsiD: ''
                    };
                } 
                // Deteksi Opsi A, B, C, D dan membuang huruf awalnya
                else if (/^[A|a]\./.test(line) && currentQuestion) {
                    currentQuestion.opsiA = line.replace(/^[A|a]\.\s*/, '');
                } 
                else if (/^[B|b]\./.test(line) && currentQuestion) {
                    currentQuestion.opsiB = line.replace(/^[B|b]\.\s*/, '');
                } 
                else if (/^[C|c]\./.test(line) && currentQuestion) {
                    currentQuestion.opsiC = line.replace(/^[C|c]\.\s*/, '');
                } 
                else if (/^[D|d]\./.test(line) && currentQuestion) {
                    currentQuestion.opsiD = line.replace(/^[D|d]\.\s*/, '');
                } 
                // Jika baris bukan nomor/opsi, gabungkan ke teks pertanyaan (jika soalnya panjang/ada paragraf ke-2)
                else {
                    if (currentQuestion && !currentQuestion.opsiA) {
                        currentQuestion.pertanyaan += '\n' + line;
                    }
                }
            }
            if (currentQuestion) parsedQuestions.push(currentQuestion);

            // 3. Gabungkan Data Word dengan Excel
            const soalData = previewKunci.map((item, index) => {
                const q = parsedQuestions[index] || {};
                return {
                    pertanyaan: q.pertanyaan || `Teks soal tidak ditemukan untuk No ${item.no}`,
                    opsiA: q.opsiA || "Opsi tidak ada di Word", 
                    opsiB: q.opsiB || "Opsi tidak ada di Word", 
                    opsiC: q.opsiC || "Opsi tidak ada di Word", 
                    opsiD: q.opsiD || "Opsi tidak ada di Word",
                    jawabanBenar: item.jawaban.toUpperCase(),
                    bobot: parseInt(item.skor) || 1
                };
            });

            // 4. Kirim ke Database
            const token = localStorage.getItem('token'); // Ambil token dari storage
            
            const response = await fetch('/api/guru/soal/import', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Tambahkan token di sini
                },
                body: JSON.stringify({ kodeUjian, soalData })
            });

            const result = await response.json();

            if (response.ok) {
                setIsSuccess(true);
                setTimeout(() => setIsSuccess(false), 3000);
            } else {
                alert("Gagal: " + (result.message || "Kesalahan server"));
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Gagal terhubung ke server atau memproses file.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto pb-10 font-sans text-left">
            {/* Header */}
            <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Integrasi Bank Soal</h1>
                    <p className="text-slate-500 mt-2 font-medium">Satukan file soal (.docx) dan kunci jawaban (.xlsx) dalam satu kode ujian.</p>
                </div>
                <Link href="/dashboard/guru/bank-soal/list" className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all shadow-sm active:scale-95">
                    <List size={20} className="text-blue-600" /> Lihat Daftar Soal
                </Link>
            </header>

            {/* Template Download Section */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex gap-4 items-start">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shrink-0"><Info size={24} /></div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-base">Belum punya template ujian?</h3>
                        <p className="text-slate-500 text-sm mt-1 leading-relaxed">Unduh template format resmi di bawah ini agar dokumen soal dan kunci jawaban dapat dibaca oleh sistem tanpa terjadi kesalahan format.</p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3 w-full md:w-auto">
                    <a href="/TemplateSoal.docx" download="TemplateSoal.docx" className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-indigo-50/30 transition-all shadow-sm">
                        <FileText size={16} className="text-indigo-600" /> Template Word (.docx) <Download size={14} className="text-slate-400 ml-1" />
                    </a>
                    <a href="/TemplateKunciJawaban.xlsx" download="TemplateKunciJawaban.xlsx" className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 text-xs font-bold rounded-xl hover:bg-emerald-50/30 transition-all shadow-sm">
                        <FileSpreadsheet size={16} className="text-emerald-600" /> Template Excel (.xlsx) <Download size={14} className="text-slate-400 ml-1" />
                    </a>
                </div>
            </div>

            {/* Form */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm mb-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Hash size={20} /></div>
                    <h2 className="font-bold text-slate-800">Identitas Paket Ujian</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Kode Ujian</label>
                        <input type="text" value={kodeUjian} onChange={(e) => setKodeUjian(e.target.value.toUpperCase())} placeholder="CONTOH: WEB1-PAS-2026" className="w-full px-5 py-4 text-slate-900 border border-slate-300 rounded-2xl focus:ring-2 focus:ring-blue-500/20 font-bold tracking-wider" />
                    </div>
                    <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 flex items-start gap-3">
                        <Info size={18} className="text-blue-500 shrink-0 mt-1" />
                        <p className="text-xs text-blue-700 leading-relaxed">Gunakan kode ini saat membuat <strong>Sesi & Token</strong> agar soal tidak tertukar.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 text-left">
                {/* Excel Area */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-emerald-50/50 border-b border-emerald-100 px-8 py-5">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2"><FileSpreadsheet className="text-emerald-600" size={24} /> Kunci Jawaban (Excel)</h3>
                    </div>
                    <div className="p-8"><textarea value={excelData} onChange={(e) => setExcelData(e.target.value)} placeholder="Paste No, Kunci, Skor dari Excel..." className="w-full h-48 p-4 text-slate-900 bg-white border-2 border-dashed border-slate-300 rounded-2xl focus:ring-2 focus:ring-blue-500/20 font-mono text-xs resize-none" /></div>
                </div>

                {/* Word Area */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="bg-indigo-50/50 border-b border-indigo-100 px-8 py-5">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2"><FileText className="text-indigo-600" size={24} /> Dokumen Soal (Word)</h3>
                    </div>
                    <div className="p-8 flex-1">
                        <div className="relative h-full border-2 border-dashed border-slate-200 bg-slate-50 rounded-[2rem] flex flex-col items-center justify-center p-6 group hover:border-indigo-500 transition-all cursor-pointer">
                            <input type="file" accept=".docx" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                            {wordFile ? <p className="font-bold text-slate-800 text-sm truncate w-full px-4 text-center">{wordFile.name}</p> : <><UploadCloud size={40} className="text-slate-300 mb-2" /><p className="font-bold text-slate-600 text-sm">Upload file .docx</p></>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Pratinjau Kunci - Akan membuang baris header "Kunci Jawaban" secara otomatis */}
            {previewKunci.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-[2rem] shadow-sm overflow-hidden mb-10">
                    <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2"><TableIcon size={18} className="text-emerald-600" /> Pratinjau Kunci</h3>
                        <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">{previewKunci.length} Baris Valid</span>
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                        <table className="w-full text-left"><tbody className="divide-y divide-slate-50">{previewKunci.map((item, idx) => (<tr key={idx}><td className="py-3 px-8 text-slate-400 text-sm font-mono">{item.no}</td><td className="py-3 px-8 font-bold text-emerald-600">{item.jawaban}</td><td className="py-3 px-8 text-slate-700 font-bold">{item.skor}</td></tr>))}</tbody></table>
                    </div>
                </div>
            )}

            {/* Tombol Simpan */}
            <div className="flex flex-col items-center">
                <button
                    onClick={handleImport}
                    disabled={isLoading}
                    className={`w-full md:w-1/2 py-5 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${isLoading ? 'bg-slate-400 cursor-not-allowed' : isSuccess ? 'bg-green-600 text-white shadow-green-600/20' : 'bg-slate-900 text-white hover:bg-black shadow-slate-900/20'}`}
                >
                    {isLoading ? "Memproses..." : isSuccess ? <><CheckCircle2 size={24} /> DATA BERHASIL DISIMPAN</> : <><Database size={24} /> IMPORT SOAL & KUNCI</>}
                </button>
            </div>
        </div>
    );
}