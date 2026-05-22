"use client";

import React, { useState, useEffect } from 'react';
import { User, Mail, Calendar, IdCard, Briefcase, KeyRound, ShieldCheck, X, Lock, ChevronRight } from 'lucide-react';

interface GuruProfile {
    id: number;
    nama: string;
    nip: string | null;
    jk: string | null;
    jabatan: string;
    statusPegawai: string;
    email: string;
    username: string;
    role: string;
    createdAt: string;
}

export default function ProfilGuruPage() {
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [showToast, setShowToast] = useState<boolean>(false);

    const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
    const [errorMsg, setErrorMsg] = useState<string>("");

    const [profile, setProfile] = useState<GuruProfile | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                // FIX 1: Ubah menjadi cbt_token agar seragam
                const token = localStorage.getItem("token") || localStorage.getItem("cbt_token");

                // Proteksi jika token kosong
                if (!token || token === "null" || token === "undefined") {
                    console.error("Token tidak ditemukan, silakan login.");
                    setProfile(null);
                    setIsLoading(false);
                    return;
                }

                const response = await fetch("/api/guru/profil", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setProfile(data);
                } else {
                    console.error("Gagal mengambil data profil dari server");
                    setProfile(null);
                }
            } catch (error) {
                console.error("Terjadi kesalahan jaringan/sistem:", error);
                setProfile(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return "-";
        const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");

        if (!passwords.current || !passwords.new || !passwords.confirm) {
            return setErrorMsg("Semua kolom harus diisi.");
        }
        if (passwords.new !== passwords.confirm) {
            return setErrorMsg("Konfirmasi sandi baru tidak cocok.");
        }
        if (passwords.new.length < 6) {
            return setErrorMsg("Sandi baru minimal 6 karakter.");
        }

        setIsSaving(true);

        try {
            // FIX 2: Memastikan pengambilan token menggunakan cbt_token
            const token = localStorage.getItem("token") || localStorage.getItem("cbt_token");
            const response = await fetch("/api/auth/ubah-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword: passwords.current,
                    newPassword: passwords.new
                })
            });

            const data = await response.json();

            if (response.ok) {
                setIsModalOpen(false);
                setPasswords({ current: "", new: "", confirm: "" }); 
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3000);
            } else {
                setErrorMsg(data.message || "Gagal mengubah kata sandi");
            }
        } catch (error) {
            setErrorMsg("Terjadi kesalahan jaringan.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="max-w-4xl mx-auto py-20 text-center text-slate-500 font-medium">Memuat profil guru...</div>;
    }

    if (!profile) {
        return <div className="max-w-4xl mx-auto py-20 text-center text-red-500 font-medium">Gagal memuat profil. Silakan coba login kembali.</div>;
    }

    return (
        <div className="max-w-4xl mx-auto pb-10 relative">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Profil Guru</h1>
                <p className="text-slate-500 mt-2 font-medium">Informasi data diri dan jabatan fungsional Anda.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Kolom Kiri */}
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center text-center">
                        <div className="w-32 h-32 bg-slate-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg mb-4 relative">
                            <User size={64} className="text-slate-400" />
                            <div className="absolute bottom-1 right-1 w-6 h-6 bg-blue-500 border-2 border-white rounded-full flex items-center justify-center">
                                <ShieldCheck size={12} className="text-white" />
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 leading-tight">{profile.nama}</h2>
                        <p className="text-blue-600 font-semibold mt-1">Tenaga Pengajar</p>
                        <div className="w-full h-px bg-slate-100 my-4"></div>
                        <p className="text-sm text-slate-500 font-mono">NIP. {profile.nip || "-"}</p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <KeyRound size={18} className="text-blue-600" /> Keamanan Akun
                        </h3>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold py-2.5 px-4 rounded-xl border border-slate-200 transition-colors text-sm text-left flex justify-between items-center group"
                        >
                            Ubah Kata Sandi
                            <ChevronRight size={16} className="text-slate-400 group-hover:text-blue-600 transition-all" />
                        </button>
                    </div>
                </div>

                {/* Kolom Kanan */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <IdCard size={18} className="text-blue-600" /> Data Fungsional
                            </h3>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4 text-left">
                                <InfoItem icon={Briefcase} label="Jabatan" value={profile.jabatan} />
                                <InfoItem icon={Mail} label="Email Institusi" value={profile.email} />
                                <InfoItem icon={Calendar} label="Tanggal Bergabung" value={formatDate(profile.createdAt)} />
                                <InfoItem icon={User} label="Status Kepegawaian" value={profile.statusPegawai} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left">
                        <div className="bg-slate-50/50 border-b border-slate-100 px-6 py-4">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Lock size={18} className="text-blue-600" /> Hak Akses Sistem
                            </h3>
                        </div>
                        <div className="p-6">
                            <ul className="space-y-3">
                                <li className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Dapat mengelola Bank Soal mandiri.
                                </li>
                                <li className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Dapat melakukan Monitoring Ujian aktif.
                                </li>
                                <li className="flex items-center gap-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    Akses penuh ke Laporan Nilai mata pelajaran terkait.
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODAL UBAH PASSWORD --- */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <Lock size={18} className="text-blue-600" /> Ubah Kata Sandi
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6">
                            <form className="space-y-4" onSubmit={handleUpdatePassword}>
                                {errorMsg && (
                                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                                        <X size={16} /> {errorMsg}
                                    </div>
                                )}

                                <div className="space-y-1 text-left">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kata Sandi Saat Ini</label>
                                    <input
                                        type="password"
                                        value={passwords.current}
                                        onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1 pt-2 text-left">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kata Sandi Baru</label>
                                    <input
                                        type="password"
                                        value={passwords.new}
                                        onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1 text-left">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Konfirmasi Sandi Baru</label>
                                    <input
                                        type="password"
                                        value={passwords.confirm}
                                        onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 text-slate-900 placeholder:text-slate-400 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors"
                                    />
                                </div>

                                <div className="pt-6 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsModalOpen(false);
                                            setErrorMsg("");
                                            setPasswords({ current: "", new: "", confirm: "" });
                                        }}
                                        className="flex-1 px-4 py-3 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className={`flex-1 px-4 py-3 rounded-xl font-semibold text-white transition-colors shadow-lg ${isSaving ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'}`}
                                    >
                                        {isSaving ? "⏳ Memproses..." : "Simpan Perubahan"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {showToast && (
                <div className="fixed top-8 right-8 z-[9999] bg-white border-l-4 border-emerald-500 shadow-xl rounded-md p-4 flex items-center gap-3">
                    <div className="bg-emerald-100 text-emerald-600 rounded-full p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-slate-800">Berhasil!</h4>
                        <p className="text-xs text-slate-500">Kata sandi Anda telah diperbarui.</p>
                    </div>
                </div>
            )}
        </div>
    );
}

interface InfoItemProps {
    icon: React.ComponentType<{ size: number; className?: string }>;
    label: string;
    value: string | null | undefined;
}

function InfoItem({ icon: Icon, label, value }: InfoItemProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5 text-slate-400"><Icon size={18} /></div>
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
                <p className="text-sm font-semibold text-slate-800 mt-1">{value || "-"}</p>
            </div>
        </div>
    );
}