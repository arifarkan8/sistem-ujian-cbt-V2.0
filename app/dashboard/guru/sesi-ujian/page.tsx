"use client";

import React, { useState, useEffect } from 'react';
import {
    KeyRound,
    Clock,
    AlertCircle,
    Hash,
    Save,
    CheckCircle
} from 'lucide-react';

export default function SesiTokenPage() {
    const [examStatus, setExamStatus] = useState<'TERTUTUP' | 'TERBUKA'>('TERTUTUP');
    const [manualToken, setManualToken] = useState('');
    
    const [duration, setDuration] = useState<number | string>(60); 
    
    const [isSaved, setIsSaved] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const [daftarMapel, setDaftarMapel] = useState<any[]>([]);
    const [selectedMapelId, setSelectedMapelId] = useState<string>('');

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const tokenAuth = localStorage.getItem('token'); 

                const res = await fetch('/api/guru/token', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${tokenAuth}` 
                    }
                });
                
                const result = await res.json();

                if (res.ok) {
                    if (result.daftarMapel) {
                        setDaftarMapel(result.daftarMapel);
                    }
                    
                    if (result.sesiAktif) {
                        setManualToken(result.sesiAktif.token || '');
                        setExamStatus(result.sesiAktif.status || 'TERTUTUP');
                        
                        if (result.sesiAktif.mapelId) {
                            setSelectedMapelId(result.sesiAktif.mapelId.toString());
                        }
                        
                        if (result.sesiAktif.durationMinutes) {
                            setDuration(result.sesiAktif.durationMinutes);
                        }
                    }
                } else {
                    console.error("Gagal mengambil data:", result.message);
                }
            } catch (error) {
                console.error("Gagal mengambil data awal:", error);
            }
        };

        fetchInitialData();
    }, []);

    const handleSaveSesi = async () => {
        if (!selectedMapelId) return alert("Pilih Mata Pelajaran terlebih dahulu!");
        if (!manualToken) return alert("Mohon tentukan token terlebih dahulu!");
        
        const durasiAngka = Number(duration);
        if (!durasiAngka || durasiAngka < 1) return alert("Durasi ujian minimal 1 menit!");
        
        setIsSaving(true);

        try {
            const tokenAuth = localStorage.getItem('token');

            const res = await fetch('/api/guru/token', {
                method: 'POST', 
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${tokenAuth}`
                },
                body: JSON.stringify({
                    mapelId: selectedMapelId,
                    token: manualToken,
                    status: examStatus,
                    durationMinutes: durasiAngka 
                })
            });

            const result = await res.json();

            if (res.ok) {
                setIsSaved(true);
                setTimeout(() => setIsSaved(false), 3000);
            } else {
                // Menampilkan error spesifik dari backend jika ada
                alert(`Gagal menyimpan sesi: ${result.message} ${result.error ? `\n\nDetail: ${result.error}` : ''}`);
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Terjadi kesalahan saat terhubung ke server.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-10 font-sans text-left">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Kontrol Sesi & Token</h1>
                <p className="text-slate-500 mt-2 font-medium">Pilih mata pelajaran, atur kode akses, durasi, dan buka sesi untuk siswa.</p>
            </header>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                <div className="flex items-center gap-4 w-full md:w-2/3">
                    <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-sm border border-blue-100 shrink-0">
                        <Hash size={28} />
                    </div>
                    <div className="w-full">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mata Pelajaran Anda</p>
                        <select 
                            value={selectedMapelId}
                            onChange={(e) => setSelectedMapelId(e.target.value)}
                            className="w-full text-lg font-bold text-slate-900 bg-transparent border-b-2 border-slate-100 pb-1 outline-none cursor-pointer hover:border-blue-300 focus:border-blue-500 transition-all appearance-none"
                        >
                            <option value="" disabled>-- Pilih Mata Pelajaran --</option>
                            {daftarMapel.length > 0 ? (
                                daftarMapel.map((mapel) => (
                                    <option key={mapel.id} value={mapel.id}>
                                        {mapel.namaMapel}
                                    </option>
                                ))
                            ) : (
                                <option disabled>Belum ada Mapel yang ditugaskan</option>
                            )}
                        </select>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 shrink-0">
                    <button
                        onClick={() => setExamStatus('TERTUTUP')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${examStatus === 'TERTUTUP' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        TUTUP SESI
                    </button>
                    <button
                        onClick={() => setExamStatus('TERBUKA')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${examStatus === 'TERBUKA' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        BUKA SESI
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-6">
                            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                                <KeyRound size={20} />
                            </div>
                            <h3 className="font-bold text-slate-800 tracking-tight">Konfigurasi Ujian</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Ketik Token Baru</label>
                                <input
                                    type="text"
                                    maxLength={6}
                                    value={manualToken || ''} 
                                    onChange={(e) => {
                                        const cleanToken = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
                                        setManualToken(cleanToken);
                                    }}
                                    placeholder="CONTOH: PW123"
                                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xl font-black font-mono tracking-[0.3em] text-blue-700 outline-none focus:border-blue-500 focus:bg-white transition-all placeholder:text-slate-200 text-center uppercase"
                                />
                                <p className="text-xs text-slate-400 font-medium italic text-center">*Maksimal 6 karakter (Huruf/Angka)</p>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-100">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Durasi Ujian (Menit)</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Clock size={18} className="text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                                    </div>
                                    <input
                                        type="number"
                                        min="1"
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                                        className="w-full px-6 py-4 pl-12 bg-slate-50 border-2 border-slate-100 rounded-2xl text-lg font-bold text-slate-700 outline-none focus:border-blue-500 focus:bg-white transition-all"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                                        <span className="text-sm font-bold text-slate-400">Menit</span>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-400 font-medium italic">*Ubah angka jika ingin waktu berbeda dari standar 60 menit.</p>
                            </div>

                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-3 mt-4">
                                <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                                    Siswa hanya bisa mengakses <strong>Mata Pelajaran</strong> ini jika status sesi <strong>TERBUKA</strong> dan memasukkan token.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSaveSesi}
                        disabled={isSaving}
                        className={`mt-8 w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                            isSaved 
                                ? 'bg-green-600 text-white shadow-green-600/20' 
                                : isSaving
                                    ? 'bg-slate-400 text-white cursor-not-allowed'
                                    : 'bg-slate-900 text-white hover:bg-black shadow-slate-900/20 active:scale-[0.98]'
                        }`}
                    >
                        {isSaved ? (
                            <><CheckCircle size={20} /> Sesi Berhasil Disimpan</>
                        ) : isSaving ? (
                            "Menyimpan..."
                        ) : (
                            <><Save size={20} /> Simpan Konfigurasi Sesi</>
                        )}
                    </button>
                </div>

                <div className={`rounded-[2rem] p-8 text-white relative overflow-hidden transition-all duration-500 ${examStatus === 'TERBUKA' ? 'bg-blue-600 shadow-2xl shadow-blue-600/30' : 'bg-slate-300 shadow-none'}`}>
                    <div className="relative z-10 flex flex-col h-full justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <p className="font-bold uppercase tracking-[0.2em] text-[10px] opacity-70">Layar Pengumuman Kelas</p>
                                <div className={`w-2 h-2 rounded-full ${examStatus === 'TERBUKA' ? 'bg-white animate-ping' : 'bg-slate-400'}`}></div>
                            </div>
                            <h3 className="text-2xl font-black tracking-tight leading-tight">
                                {examStatus === 'TERBUKA' ? 'UJIAN SEDANG BERLANGSUNG' : 'UJIAN BELUM DIMULAI'}
                            </h3>
                        </div>

                        <div className="my-10 text-center">
                            <p className="text-[10px] font-bold opacity-60 mb-2 uppercase tracking-widest">Token Akses</p>
                            <div className={`inline-block px-10 py-6 rounded-3xl border-2 font-mono text-5xl font-black tracking-[0.2em] transition-colors ${examStatus === 'TERBUKA' ? 'bg-white/10 border-white/20 text-white' : 'bg-slate-400/20 border-slate-400/30 text-slate-400'}`}>
                                {manualToken || '------'}
                            </div>
                        </div>

                        <div className="bg-black/10 rounded-xl p-4 border border-white/5 flex items-center gap-3">
                            <Clock size={20} className="text-white/70 shrink-0" />
                            <p className="text-[11px] font-medium opacity-90 leading-relaxed italic">
                                Ujian dilaksanakan selama <strong>{duration || 0} Menit</strong>. Waktu akan otomatis berjalan setelah siswa masuk.
                            </p>
                        </div>
                    </div>
                    <KeyRound size={200} className="absolute -right-20 -bottom-20 text-white/5 rotate-12" />
                </div>
            </div>
        </div>
    );
}