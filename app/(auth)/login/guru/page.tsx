"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ShieldCheck, LayoutDashboard, Book, Loader2, Eye, EyeOff } from 'lucide-react'; 

export default function GuruLoginPage() {
    const router = useRouter();
    
    // --- STATE LOGIN ---
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    
    // State baru untuk Show/Hide Password
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault(); 
        setErrorMsg('');
        
        if (!username || !password) {
            setErrorMsg("NIP/Email dan Kata Sandi tidak boleh kosong!");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                router.push('/dashboard/guru');
            } else {
                setErrorMsg(data.message || "Gagal melakukan login");
            }
        } catch (error) {
            console.error("Login error:", error);
            setErrorMsg("Terjadi kesalahan koneksi ke server");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8 relative">
            <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-2xl shadow-slate-300/50 overflow-hidden flex flex-col lg:flex-row border border-slate-200">
                {/* Sisi Kiri: Panel Informasi Guru */}
                <div className="w-full lg:w-5/12 relative p-8 md:p-12 flex flex-col justify-between bg-[url('/gedung-sekolah.jpg')] bg-cover bg-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-900/95 to-slate-900/95"></div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold tracking-wide uppercase mb-8">
                            <ShieldCheck size={14} className="text-slate-400" />
                            Portal Pendidik
                        </div>

                        <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
                            Sistem Pendidik <br />
                            <span className="text-purple-300 font-bold">SMK NUFA CITRA MANDIRI</span>
                        </h1>
                        <p className="text-slate-300 text-base leading-relaxed max-w-sm">
                            Kelola manajemen soal, pantau jalannya ujian, dan olah nilai siswa dengan sistem terintegrasi.
                        </p>
                    </div>

                    <div className="relative z-10 mt-12 lg:mt-0 space-y-4">
                        <div className="flex items-center gap-4 bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10">
                            <div className="p-2 bg-slate-700 rounded-lg">
                                <LayoutDashboard className="text-slate-200 w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-white font-medium text-sm">Monitoring Real-time</h4>
                                <p className="text-slate-400 text-xs mt-0.5">Pantau status siswa yang sedang ujian</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sisi Kanan: Form Login Guru */}
                <div className="w-full lg:w-7/12 p-8 md:p-16 lg:p-20 flex flex-col justify-center bg-white relative">
                    <div className="mb-10 text-center lg:text-left">
                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 mx-auto lg:mx-0 text-purple-600">
                            <Book size={28} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">Selamat Datang, Guru</h2>
                        <p className="text-slate-500 mt-2 text-sm">Silakan masuk menggunakan akun NIP atau Email terdaftar.</p>
                    </div>

                    {errorMsg && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 text-sm font-semibold rounded-xl text-center animate-in fade-in zoom-in duration-300">
                            {errorMsg}
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleLogin}>
                        {/* Input NIP / Email */}
                        <div className="space-y-1.5">
                            <label htmlFor="identifier" className="block text-sm font-medium text-slate-700">
                                NIP / Email Terdaftar
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Mail size={18} className="text-slate-400 group-focus-within:text-slate-800 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    id="identifier"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="block w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-500/10 focus:border-slate-800 transition-all outline-none"
                                    placeholder="Masukkan NIP atau Email"
                                    required
                                />
                            </div>
                        </div>

                        {/* Input Password */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                    Kata Sandi
                                </label>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                    <Lock size={18} className="text-slate-400 group-focus-within:text-slate-800 transition-colors" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"} 
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-500/10 focus:border-slate-800 transition-all outline-none"
                                    placeholder="••••••••"
                                    required
                                />
                                {/* Tombol Toggle Password */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 px-4 rounded-xl transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98] ${isLoading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                                {isLoading ? <><Loader2 className="animate-spin" size={20} /> Memproses...</> : 'Masuk ke Dashboard Guru'}
                            </button>
                        </div>
                        
                        {/* Pindahan Link Kembali ke Portal Utama */}
                        <div className="text-center mt-4">
                            <Link href="/" className="text-sm text-slate-500 hover:text-purple-600 font-medium transition-colors inline-flex items-center gap-1">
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