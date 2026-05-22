"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, ChevronLeft, ChevronRight, AlertTriangle, Loader2, CheckCircle2, AlertOctagon, Lock } from "lucide-react"; // <-- Tambahan Lock

interface Soal {
    id: number;
    pertanyaan: string;
    opsiA: string;
    opsiB: string;
    opsiC: string;
    opsiD: string;
    opsiE?: string | null;
}

export default function ExamInterfacePage() {
    const params = useParams();
    const router = useRouter();
    const mapelSlug = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // State Manajemen UI
    const [isBlocked, setIsBlocked] = useState(false); // <-- STATE BARU UNTUK BLOKIR UI
    const [showConfirmModal, setShowConfirmModal] = useState(false); 
    const [showWarningModal, setShowWarningModal] = useState(false); 
    const [jumlahPelanggaran, setJumlahPelanggaran] = useState(0); 
    
    const [soalList, setSoalList] = useState<Soal[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    
    const [jawaban, setJawaban] = useState<Record<number, string>>({});
    const [raguRagu, setRaguRagu] = useState<Record<number, boolean>>({});
    
    const jawabanRef = useRef<Record<number, string>>({});
    const raguRef = useRef<Record<number, boolean>>({});
    
    const [waktuSelesai, setWaktuSelesai] = useState<string | null>(null);
    const [waktuSisaDetik, setWaktuSisaDetik] = useState<number>(0);

    useEffect(() => {
        jawabanRef.current = jawaban;
        raguRef.current = raguRagu;
    }, [jawaban, raguRagu]);

    // Fitur Keamanan (CCTV)
    useEffect(() => {
        if (isBlocked) return; // Nonaktifkan pelacak jika halaman sedang diblokir

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "Yakin ingin keluar? Jawaban belum disubmit!"; 
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                setJumlahPelanggaran(prev => prev + 1);
                setShowWarningModal(true);
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [isBlocked]);

    const fetchSoal = useCallback(async () => {
        try {
            const token = localStorage.getItem("cbt_token");
            const sesiId = localStorage.getItem("cbt_sesi_id");

            if (!sesiId) {
                router.push("/dashboard/siswa");
                return;
            }

            const res = await fetch(`/api/ujian/mapel?slug=${mapelSlug}&sesiId=${sesiId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            
            // TANGKAP STATUS 403 (SUDAH SELESAI)
            if (res.status === 403) {
                setIsBlocked(true); // Aktifkan Layar Gembok
                setIsLoading(false);
                return;
            }

            const data = await res.json();
            const arraySoal = data.questions || [];

            if (res.ok && arraySoal.length > 0) {
                setSoalList(arraySoal);
                const durasiGuruMenit = parseInt(data.durasi || "120"); 
                const waktuMulaiSiswa = new Date(data.waktuMulai).getTime(); 
                
                const targetSelesaiMs = waktuMulaiSiswa + (durasiGuruMenit * 60 * 1000);
                setWaktuSelesai(new Date(targetSelesaiMs).toISOString());
            } else {
                throw new Error(data.message || "Gagal mengambil soal.");
            }
        } catch (error) {
            console.error("💥 [FRONTEND ERROR]:", error);
            setIsBlocked(true); // Jika error, lempar ke layar gembok
        } finally {
            setIsLoading(false);
        }
    }, [mapelSlug, router]);

    useEffect(() => {
        fetchSoal();
    }, [fetchSoal]);

    // Fungsi Submit
    const eksekusiSubmit = async (isAuto = false) => {
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const sesiId = localStorage.getItem("cbt_sesi_id");

            const res = await fetch("/api/ujian/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    sesiId: sesiId,
                    jawabanSiswa: jawabanRef.current,
                    raguSiswa: raguRef.current,
                })
            });

            if (res.ok) {
                router.push("/ujian/selesai");
            } else {
                const data = await res.json();
                alert("Gagal menyimpan jawaban: " + data.message);
                setIsSubmitting(false);
                setShowConfirmModal(false);
            }
        } catch (error) {
            console.error("[FRONTEND] Error submit:", error);
            alert("Terjadi kesalahan jaringan saat mengirim jawaban.");
            setIsSubmitting(false);
            setShowConfirmModal(false);
        }
    };

    const handlePemicuSubmit = (isAuto = false) => {
        if (isAuto) eksekusiSubmit(true);
        else setShowConfirmModal(true); 
    };

    // Effect Hitung Mundur
    useEffect(() => {
        if (!waktuSelesai || isBlocked) return;

        const intervalTimer = setInterval(() => {
            const waktuSekarang = new Date().getTime();
            const waktuTarget = new Date(waktuSelesai).getTime(); 
            const selisihMilidetik = waktuTarget - waktuSekarang;

            if (selisihMilidetik <= 0) {
                clearInterval(intervalTimer);
                setWaktuSisaDetik(0);
                handlePemicuSubmit(true); 
            } else {
                setWaktuSisaDetik(Math.floor(selisihMilidetik / 1000));
            }
        }, 1000);

        return () => clearInterval(intervalTimer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [waktuSelesai, isBlocked]);

    const formatWaktu = (totalDetik: number) => {
        const jam = Math.floor(totalDetik / 3600);
        const menit = Math.floor((totalDetik % 3600) / 60);
        const detik = totalDetik % 60;
        return `${jam.toString().padStart(2, '0')} : ${menit.toString().padStart(2, '0')} : ${detik.toString().padStart(2, '0')}`;
    };

    const handlePilihJawaban = (soalId: number, opsi: string) => {
        setJawaban(prev => ({ ...prev, [soalId]: opsi }));
    };

    const toggleRaguRagu = (soalId: number) => {
        setRaguRagu(prev => ({ ...prev, [soalId]: !prev[soalId] }));
    };

    // ==========================================
    // RENDER UI BLOKIR JIKA SISWA SUDAH SELESAI
    // ==========================================
    if (isBlocked) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="w-full max-w-md bg-white rounded-[2rem] p-8 shadow-xl border border-slate-200 text-center animate-in zoom-in duration-300">
                    <div className="mx-auto w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6 border-4 border-white shadow-lg shadow-red-100/50">
                        <Lock size={40} className="text-red-500" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight mb-3">Akses Ditolak</h2>
                    <p className="text-slate-500 font-medium mb-8 leading-relaxed px-4">
                        Anda sudah menyelesaikan ujian ini. Sistem telah merekam dan mengunci akses Anda untuk mencegah pengerjaan ulang.
                    </p>
                    <button 
                        onClick={() => router.push("/dashboard/siswa")}
                        className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-lg shadow-slate-800/20 flex items-center justify-center gap-2"
                    >
                        Kembali ke Dashboard
                    </button>
                </div>
            </div>
        );
    }

    if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 size={40} className="animate-spin text-blue-600" /></div>;
    if (soalList.length === 0) return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-red-500 font-medium">Tidak ada soal.</div>;

    const soalAktif = soalList[currentIndex];
    const totalSoal = soalList.length;
    const soalTerjawab = Object.keys(jawaban).length;
    const soalKosong = totalSoal - soalTerjawab;

    return (
        <div className="min-h-screen bg-slate-50 select-none relative">
            
            {/* Modal Pelanggaran (Tetap Sama) */}
            {showWarningModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-red-900/80 backdrop-blur-md px-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all animate-in zoom-in duration-300">
                        <div className="bg-red-600 p-8 text-center relative overflow-hidden">
                            <AlertOctagon size={64} className="mx-auto text-white mb-2 animate-pulse" />
                            <h3 className="text-2xl font-black text-white tracking-wide">PELANGGARAN!</h3>
                        </div>
                        <div className="p-8 text-center space-y-5">
                            <p className="text-slate-700 text-lg font-medium leading-relaxed">
                                Sistem mendeteksi Anda telah meninggalkan halaman ujian (membuka tab/aplikasi lain).
                            </p>
                            <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                                <span className="block text-4xl font-black text-red-600">{jumlahPelanggaran}</span>
                                <span className="text-xs text-red-500 font-bold uppercase tracking-widest">Total Peringatan</span>
                            </div>
                            <p className="text-sm text-slate-500 font-medium">
                                Segala bentuk kecurangan dicatat ke dalam server. Jika peringatan terlalu banyak, ujian Anda dapat dibatalkan oleh pengawas.
                            </p>
                        </div>
                        <div className="p-4 bg-slate-50 border-t border-slate-100">
                            <button 
                                onClick={() => setShowWarningModal(false)}
                                className="w-full py-3.5 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors shadow-lg shadow-slate-800/30"
                            >
                                Saya Mengerti & Kembali ke Ujian
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Selesai (Tetap Sama) */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="bg-blue-600 p-6 text-center">
                            <CheckCircle2 size={48} className="mx-auto text-white mb-2" />
                            <h3 className="text-xl font-bold text-white">Konfirmasi Selesai</h3>
                        </div>
                        <div className="p-6 text-center space-y-4">
                            <p className="text-slate-600 font-medium">
                                Apakah Anda yakin ingin menyelesaikan ujian ini? Waktu yang tersisa tidak dapat dilanjutkan kembali.
                            </p>
                            <div className="bg-slate-50 rounded-xl p-4 flex justify-around border border-slate-100">
                                <div className="text-center">
                                    <span className="block text-2xl font-bold text-green-600">{soalTerjawab}</span>
                                    <span className="text-xs text-slate-500 font-semibold uppercase">Terjawab</span>
                                </div>
                                <div className="w-px bg-slate-200 mx-2"></div>
                                <div className="text-center">
                                    <span className={`block text-2xl font-bold ${soalKosong > 0 ? 'text-red-500' : 'text-slate-700'}`}>{soalKosong}</span>
                                    <span className="text-xs text-slate-500 font-semibold uppercase">Kosong</span>
                                </div>
                            </div>
                            {soalKosong > 0 && (
                                <p className="text-sm text-red-500 font-semibold bg-red-50 p-2 rounded-lg flex items-center justify-center gap-2">
                                    <AlertTriangle size={16} /> Masih ada soal yang belum dijawab!
                                </p>
                            )}
                        </div>
                        <div className="p-4 bg-slate-50 flex gap-3 border-t border-slate-100">
                            <button 
                                onClick={() => setShowConfirmModal(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-3 px-4 rounded-xl font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 transition-colors disabled:opacity-50"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={() => eksekusiSubmit(false)}
                                disabled={isSubmitting}
                                className="flex-1 py-3 px-4 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
                            >
                                {isSubmitting ? <><Loader2 size={18} className="animate-spin" /> Mengirim...</> : 'Ya, Kumpulkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* SISA KODE UI SOAL TETAP SAMA SEPERTI SEBELUMNYA */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg font-bold text-sm tracking-wider">CBT</div>
                    <h1 className="font-bold text-slate-800 tracking-wide uppercase">{mapelSlug.replace("-", " ")}</h1>
                </div>
                <div className={`flex items-center gap-3 border px-5 py-2 rounded-xl font-mono font-bold text-xl shadow-inner transition-all ${waktuSisaDetik < 300 ? 'border-red-200 bg-red-50 text-red-600 animate-pulse' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                    <Clock size={20} className={waktuSisaDetik < 300 ? 'text-red-500' : 'text-slate-400'} />
                    {formatWaktu(waktuSisaDetik)}
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex justify-between items-center">
                            <h2 className="font-bold text-slate-700">Soal Nomor <span className="text-blue-600 text-2xl ml-1">{currentIndex + 1}</span></h2>
                        </div>
                        <div className="p-6">
                            <div className="text-slate-800 text-lg leading-relaxed mb-8 font-medium">
                                {soalAktif?.pertanyaan || "Pertanyaan tidak ditemukan."}
                            </div>
                            <div className="space-y-3.5">
                                {['A', 'B', 'C', 'D', 'E'].map((opsi) => {
                                    const teksOpsi = soalAktif[(`opsi${opsi}` as keyof Soal)] as string | undefined;
                                    if (!teksOpsi) return null;
                                    const isSelected = jawaban[soalAktif.id] === opsi;

                                    return (
                                        <label key={opsi} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-150 ${isSelected ? 'border-blue-500 bg-blue-50/50 shadow-sm' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'}`}>
                                            <input type="radio" name={`soal-${soalAktif.id}`} value={opsi} checked={isSelected} onChange={() => handlePilihJawaban(soalAktif.id, opsi)} className="w-5 h-5 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                                            <span className={`font-bold w-6 h-6 flex items-center justify-center rounded-md text-sm ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{opsi}</span>
                                            <span className="text-slate-700 font-medium">{teksOpsi}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                        <button onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))} disabled={currentIndex === 0} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 disabled:opacity-40 transition-colors">
                            <ChevronLeft size={18} /> Sebelumnya
                        </button>
                        <button onClick={() => toggleRaguRagu(soalAktif.id)} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl border-2 font-bold transition-all ${raguRagu[soalAktif.id] ? 'border-orange-500 text-orange-600 bg-orange-50 shadow-sm' : 'border-orange-200 text-orange-500 hover:bg-orange-50/50'}`}>
                            <AlertTriangle size={18} /> Ragu-ragu
                        </button>
                        {currentIndex === soalList.length - 1 ? (
                            <button onClick={() => handlePemicuSubmit(false)} className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold transition-colors shadow-md">
                                Selesai Ujian
                            </button>
                        ) : (
                            <button onClick={() => setCurrentIndex(prev => Math.min(soalList.length - 1, prev + 1))} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors shadow-md">
                                Selanjutnya <ChevronRight size={18} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-24">
                        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70">
                            <h3 className="font-bold text-slate-700">Daftar Nomor Soal</h3>
                        </div>
                        <div className="p-5 max-h-[400px] overflow-y-auto">
                            <div className="grid grid-cols-4 gap-3">
                                {soalList.map((soal, idx) => {
                                    let btnStyle = "border-slate-200 text-slate-600 bg-white hover:border-slate-300"; 
                                    if (idx === currentIndex) btnStyle = "border-blue-600 bg-blue-600 text-white ring-4 ring-blue-100";
                                    else if (raguRagu[soal.id]) btnStyle = "border-orange-500 bg-orange-500 text-white";
                                    else if (jawaban[soal.id]) btnStyle = "border-green-600 bg-green-600 text-white";

                                    return <button key={soal.id} onClick={() => setCurrentIndex(idx)} className={`h-11 w-full rounded-xl border text-sm font-bold flex items-center justify-center transition-all ${btnStyle}`}>{idx + 1}</button>;
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}