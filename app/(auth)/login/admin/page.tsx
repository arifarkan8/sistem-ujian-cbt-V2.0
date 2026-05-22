"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ShieldCheck, Settings, Shield, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
    const router = useRouter();
    
    // State untuk form input
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    
    // State untuk UI
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // Fungsi Submit Login
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg("");

        try {
            const res = await fetch("/api/auth/login", { 
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new TypeError("API tidak ditemukan (Error 404). Pastikan URL benar.");
            }

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Gagal melakukan login");
            }

            if (data.user.role !== "ADMIN") {
                throw new Error("Akses ditolak! Anda bukan Administrator.");
            }

            localStorage.setItem("cbt_token", data.token);
            localStorage.setItem("cbt_user", JSON.stringify(data.user));

            router.push("/dashboard/admin");

        } catch (error: any) {
            setErrorMsg(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8 relative">
            <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-2xl shadow-slate-300/50 overflow-hidden flex flex-col lg:flex-row border border-slate-200">

                {/* Sisi Kiri: Panel Informasi Admin */}
                <div className="w-full lg:w-5/12 relative p-8 md:p-12 flex flex-col justify-between bg-[url('/gedung-sekolah.jpg')] bg-cover bg-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/95 to-slate-900/95"></div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold tracking-wide uppercase mb-8">
                            <ShieldCheck size={14} className="text-emerald-400" />
                            Portal Administrator
                        </div>

                        <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
                            Sistem Admin <br />
                            <span className="text-emerald-400 font-bold">SMK NUFA CITRA MANDIRI</span>
                        </h1>
                        <p className="text-emerald-100/80 text-base leading-relaxed max-w-sm">
                            Manajemen data master, konfigurasi jadwal global, dan akses rekapitulasi nilai seluruh sekolah.
                        </p>
                    </div>

                    <div className="relative z-10 mt-12 lg:mt-0 space-y-4">
                        <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                            <div className="p-2 bg-emerald-700/50 rounded-lg">
                                <Settings className="text-emerald-200 w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-white font-medium text-sm">Kendali Sistem Penuh</h4>
                                <p className="text-emerald-200/60 text-xs mt-0.5">Akses pengaturan inti dan hak pengguna</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sisi Kanan: Form Login Admin */}
                <div className="w-full lg:w-7/12 p-8 md:p-16 lg:p-20 flex flex-col justify-center bg-white relative">

                    <div className="mb-10 text-center lg:text-left">
                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4 mx-auto lg:mx-0 text-emerald-600">
                            <Shield size={28} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">Login Administrator</h2>
                        <p className="text-slate-500 mt-2 text-sm">Masuk menggunakan kredensial admin Anda.</p>
                    </div>

                    {/* Notifikasi Error */}
                    {errorMsg && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-600 animate-in fade-in zoom-in duration-300">
                            <AlertCircle size={20} className="shrink-0" />
                            <p className="text-sm font-semibold">{errorMsg}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        {/* Input Email/Username */}
                        <div className="space-y-1.5">
                            <label htmlFor="identifier" className="block text-sm font-medium text-slate-700">
                                Username / Email
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Mail size={18} className="text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    id="identifier"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                                    placeholder="Masukkan Username atau Email"
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {/* Input Password dengan Tombol Mata */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                    Kata Sandi
                                </label>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Lock size={18} className="text-slate-400 group-focus-within:text-emerald-600 transition-colors" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
                                    placeholder="••••••••"
                                    required
                                    disabled={isLoading}
                                />
                                {/* Tombol Lihat Password */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-emerald-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        {/* Tombol Masuk - Emerald */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 px-4 rounded-xl transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.98] flex justify-center items-center gap-2 disabled:bg-emerald-400 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Memproses...
                                    </>
                                ) : (
                                    "Masuk sebagai Admin"
                                )}
                            </button>
                        </div>
                        
                        {/* Pindahan Link Kembali ke Portal Utama */}
                        <div className="text-center mt-4">
                            <Link href="/" className="text-sm text-slate-500 hover:text-emerald-600 font-medium transition-colors inline-flex items-center gap-1">
                                &larr; Kembali ke Portal Utama
                            </Link>
                        </div>
                    </form>

                    <div className="mt-12 text-center text-xs text-slate-400 font-medium">
                        Sistem CBT SMK NUFA CITRA MANDIRI v1.0
                    </div>
                </div>
            </div>
        </main>
    );
}