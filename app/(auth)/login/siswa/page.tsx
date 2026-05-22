"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Lock, MonitorSmartphone, GraduationCap, Loader2, Eye, EyeOff } from 'lucide-react'; 

export default function StudentLoginPage() {
  const router = useRouter();

  // State untuk menyimpan inputan user
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // State untuk indikator loading dan error
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // State baru untuk Show/Hide Password
  const [showPassword, setShowPassword] = useState(false);

  // Fungsi yang dijalankan saat tombol login ditekan
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); 
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal login, periksa NIS dan Sandi Anda.");
      }

      localStorage.setItem("cbt_token", data.token);
      localStorage.setItem("cbt_user", JSON.stringify(data.user));

      router.push("/dashboard/siswa");

    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 relative">
      <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-2xl shadow-slate-200/50 overflow-hidden flex flex-col lg:flex-row border border-slate-100">

        {/* Sisi Kiri: Branding */}
        <div className="w-full lg:w-5/12 relative p-8 md:p-12 flex flex-col justify-between bg-[url('/gedung-sekolah.jpg')] bg-cover bg-center">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-700/95 to-indigo-900/95"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-semibold uppercase mb-8">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              Portal Siswa Aktif
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight mb-4">
              Sistem Ujian <br />
              <span className="text-blue-300 font-bold">SMK NUFA CITRA MANDIRI</span>
            </h1>
            <p className="text-blue-100/80 text-base max-w-sm">
              Silakan login untuk mengakses daftar mata pelajaran yang diujikan hari ini.
            </p>
          </div>
          <div className="relative z-10 mt-12 space-y-4">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/10 text-white">
              <MonitorSmartphone size={24} className="text-blue-300" />
              <span className="text-sm font-medium">Ujian Terpantau Sistem</span>
            </div>
          </div>
        </div>

        {/* Sisi Kanan: Form Login */}
        <div className="w-full lg:w-7/12 p-8 md:p-16 lg:p-20 flex flex-col justify-center bg-white relative">
          <div className="mb-10 text-center lg:text-left">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 mx-auto lg:mx-0 text-blue-600">
              <GraduationCap size={28} />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Masuk Akun</h2>
            <p className="text-slate-500 mt-2 text-sm text-balance">Masukkan NIS dan kata sandi yang telah diberikan sekolah.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                {errorMsg}
              </div>
            )}

            <div className="space-y-4">
              {/* Input NIS */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">NIS (Nomor Induk Siswa)</label>
                <div className="relative group">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all font-medium text-slate-900 placeholder:text-slate-400"
                    placeholder="Contoh: 23101140"
                    required
                  />
                </div>
              </div>

              {/* Input Password */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Kata Sandi</label>
                <div className="relative group">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"} 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all font-medium text-slate-900 placeholder:text-slate-400"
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
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] cursor-pointer"
              >
                {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Masuk ke Dashboard"}
              </button>
            </div>
            
            {/* Pindahan Link Kembali ke Portal Utama */}
            <div className="text-center mt-2 pb-2">
              <Link href="/" className="text-sm text-slate-500 hover:text-blue-600 font-medium transition-colors inline-flex items-center gap-1">
                  &larr; Kembali ke Portal Utama
              </Link>
            </div>

            <div className="text-center pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400">Sistem CBT SMK NUFA CITRA MANDIRI v1.0</p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}