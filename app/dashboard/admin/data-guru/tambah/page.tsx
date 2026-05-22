"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
// IMPORT MODAL TEMAN ANDA: Sesuaikan path-nya jika berbeda
import FeedbackModal from '@/app/components/FeedbackModal'; 

export default function TambahGuruPage() {
    const router = useRouter();

    // State Input Form
    const [formData, setFormData] = useState({
        nip: '',
        nama: '',
        jk: '',
        email: '',
        jabatan: '',
        statusPegawai: '',
        mapelName: '',
        password: '123456' // Default
    });

    const [isLoading, setIsLoading] = useState(false);

    // State Modal Feedback
    const [modal, setModal] = useState({
        isOpen: false,
        type: 'success' as 'success' | 'error',
        message: ''
    });

    // Handle perubahan input
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    // FUNGSI SUBMIT DATA
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = localStorage.getItem("cbt_token");
            
            // PASTIKAN URL INI BENAR: "/api/admin/guru"
            const res = await fetch("/api/admin/guru", {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            // Cek apakah response itu HTML (Error sistem) atau JSON (Berhasil)
            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("API tidak ditemukan (404/500). Cek letak file route.js Anda!");
            }

            const result = await res.json();

            if (res.ok) {
                setModal({ isOpen: true, type: 'success', message: result.message });
                setTimeout(() => {
                    router.push("/dashboard/admin/data-guru");
                }, 2000);
            } else {
                setModal({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error: any) {
            console.error(error);
            setModal({ isOpen: true, type: 'error', message: error.message || "Terjadi kesalahan jaringan" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-4xl relative">
            {/* Header / Back Button */}
            <div>
                <Link 
                    href="/dashboard/admin/data-guru" 
                    className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-4"
                >
                    <ArrowLeft size={20} />
                    <span>Kembali</span>
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">Tambah Data Guru</h1>
                <p className="text-slate-500 mt-1">Masukkan informasi lengkap guru baru untuk didaftarkan ke dalam sistem.</p>
            </div>

            {/* Form Container */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        <div className="space-y-2">
                            <label htmlFor="nip" className="block text-sm font-medium text-slate-700">NIP (Username Login) *</label>
                            <input type="text" id="nip" value={formData.nip} onChange={handleChange} required placeholder="Contoh: 198001012005011001" className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="nama" className="block text-sm font-medium text-slate-700">Nama Lengkap beserta Gelar *</label>
                            <input type="text" id="nama" value={formData.nama} onChange={handleChange} required placeholder="Contoh: Budi Santoso, S.Pd" className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Institusi</label>
                            <input type="email" id="email" value={formData.email} onChange={handleChange} placeholder="Contoh: budi@smk.sch.id" className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="jk" className="block text-sm font-medium text-slate-700">Jenis Kelamin *</label>
                            <select id="jk" value={formData.jk} onChange={handleChange} required className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors">
                                <option value="">Pilih Jenis Kelamin</option>
                                <option value="L">Laki-laki</option>
                                <option value="P">Perempuan</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="jabatan" className="block text-sm font-medium text-slate-700">Jabatan Akademik *</label>
                            <select id="jabatan" value={formData.jabatan} onChange={handleChange} required className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors">
                                <option value="">Pilih Jabatan</option>
                                <option value="Guru Produktif RPL">Guru Produktif RPL</option>
                                <option value="Guru Produktif TKJ">Guru Produktif TKJ</option>
                                <option value="Guru Normatif">Guru Normatif</option>
                                <option value="Guru Adaptif">Guru Adaptif</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="statusPegawai" className="block text-sm font-medium text-slate-700">Status Kepegawaian *</label>
                            <select id="statusPegawai" value={formData.statusPegawai} onChange={handleChange} required className="w-full bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors">
                                <option value="">Pilih Status</option>
                                <option value="Guru Tetap">Guru Tetap</option>
                                <option value="Guru Honorer">Guru Honorer</option>
                                <option value="ASN / PNS">ASN / PNS</option>
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label htmlFor="mapelName" className="block text-sm font-medium text-slate-700">Mata Pelajaran Utama Diampu</label>
                            <select id="mapelName" value={formData.mapelName} onChange={handleChange} className="w-full md:w-1/2 bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors">
                                <option value="">Pilih Mata Pelajaran (Opsional)</option>
                                <option value="Matematika">Matematika</option>
                                <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                                <option value="Bahasa Inggris">Bahasa Inggris</option>
                                <option value="Pemrograman Web">Pemrograman Web</option>
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-2 pt-4 border-t border-slate-100">
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700">Password Akun Sementara</label>
                            <input type="text" id="password" value={formData.password} onChange={handleChange} required className="w-full md:w-1/2 bg-slate-50 px-4 py-2.5 text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                            <p className="text-xs text-slate-500 mt-1">Password default ini akan digunakan guru untuk login pertama kali.</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-100">
                        <Link href="/dashboard/admin/data-guru" className="w-full sm:w-auto">
                            <button type="button" disabled={isLoading} className="w-full px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors">
                                Batal
                            </button>
                        </Link>
                        <button type="submit" disabled={isLoading} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-lg font-medium transition-colors shadow-sm shadow-emerald-600/20 disabled:opacity-70">
                            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            <span>{isLoading ? "Menyimpan..." : "Simpan Data"}</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* PANGGIL KOMPONEN FEEDBACK MODAL TEMAN ANDA DI SINI */}
            <FeedbackModal 
                isOpen={modal.isOpen}
                type={modal.type}
                message={modal.message}
                onClose={() => setModal({ ...modal, isOpen: false })}
            />
        </div>
    );
}