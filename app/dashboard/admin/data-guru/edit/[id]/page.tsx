"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import FeedbackModal from '@/app/components/FeedbackModal'; // Sesuaikan path jika berbeda

export default function EditGuruPage() {
    const params = useParams();
    const router = useRouter();
    const idGuru = params.id;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        nip: '',
        nama: '',
        jk: '',
        email: '',
        jabatan: '',
        statusPegawai: '',
        password: ''
    });

    const [modal, setModal] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    // AMBIL DATA GURU SAAT HALAMAN DIBUKA
    useEffect(() => {
        const fetchGuru = async () => {
            if (!idGuru) return;
            
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch(`/api/admin/guru/${idGuru}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });
                
                const result = await res.json();
                
                if (res.ok) {
                    const guru = result.data;
                    setFormData({
                        nip: guru.nip || '',
                        nama: guru.nama || '',
                        jk: guru.jk || '',
                        email: guru.email || '',
                        jabatan: guru.jabatan || '',
                        statusPegawai: guru.statusPegawai || '',
                        password: '' // Kosongkan agar tidak tertimpa kecuali diketik
                    });
                } else {
                    alert(result.message || "Gagal memuat data dari server");
                }
            } catch (error) {
                console.error("Error Fetch Edit:", error);
                alert("Terjadi kesalahan jaringan saat mengambil data.");
            } finally {
                setIsLoading(false);
            }
        };
        
        fetchGuru();
    }, [idGuru]);

    const handleChange = (e: any) => setFormData({ ...formData, [e.target.id]: e.target.value });

    // SIMPAN PERUBAHAN EDIT
    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/guru/${idGuru}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            const result = await res.json();
            
            if (res.ok) {
                setModal({ isOpen: true, type: 'success', message: result.message });
                setTimeout(() => router.push("/dashboard/admin/data-guru"), 2000);
            } else {
                setModal({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error) {
            setModal({ isOpen: true, type: 'error', message: "Terjadi kesalahan koneksi" });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center"><Loader2 className="animate-spin inline text-emerald-600" /> Memuat data...</div>;

    return (
        <div className="space-y-6 max-w-4xl relative">
            <div>
                <Link href="/dashboard/admin/data-guru" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-medium mb-4">
                    <ArrowLeft size={20} /> <span>Kembali</span>
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">Edit Data Guru</h1>
                <p className="text-slate-500 mt-1">Perbarui informasi data guru dan akses akun sistem CBT.</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <form onSubmit={handleUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">NIP (Tidak bisa diubah)</label>
                            {/* NIP sengaja dibuat text-slate-500 karena disabled */}
                            <input type="text" id="nip" value={formData.nip} disabled className="w-full bg-slate-100 px-4 py-2.5 text-slate-500 border border-slate-200 rounded-lg cursor-not-allowed" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Nama Lengkap *</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <input type="text" id="nama" value={formData.nama} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Email Institusi</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <input type="email" id="email" value={formData.email} onChange={handleChange} className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Jenis Kelamin *</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <select id="jk" value={formData.jk} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors appearance-none">
                                <option value="">Pilih Jenis Kelamin</option>
                                <option value="L">Laki-laki</option>
                                <option value="P">Perempuan</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Jabatan Akademik *</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <select id="jabatan" value={formData.jabatan} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors appearance-none">
                                <option value="">Pilih Jabatan</option>
                                <option value="Guru Produktif RPL">Guru Produktif RPL</option>
                                <option value="Guru Produktif TKJ">Guru Produktif TKJ</option>
                                <option value="Guru Normatif">Guru Normatif</option>
                                <option value="Guru Adaptif">Guru Adaptif</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Status Kepegawaian *</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <select id="statusPegawai" value={formData.statusPegawai} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors appearance-none">
                                <option value="">Pilih Status</option>
                                <option value="Guru Tetap">Guru Tetap</option>
                                <option value="Guru Honorer">Guru Honorer</option>
                                <option value="ASN / PNS">ASN / PNS</option>
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-2 pt-4 border-t border-slate-100">
                            <label className="block text-sm font-medium text-slate-700">Ubah Password Akun (Opsional)</label>
                            {/* PERBAIKAN: Menambahkan text-slate-900 */}
                            <input type="text" id="password" value={formData.password} onChange={handleChange} placeholder="Kosongkan jika tidak ingin diubah" className="w-full md:w-1/2 bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-colors" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                        <Link href="/dashboard/admin/data-guru">
                            <button type="button" className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors">Batal</button>
                        </Link>
                        <button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-lg disabled:opacity-70 shadow-lg shadow-emerald-600/20 font-medium transition-colors">
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                            <span>Simpan Perubahan</span>
                        </button>
                    </div>
                </form>
            </div>

            <FeedbackModal isOpen={modal.isOpen} type={modal.type} message={modal.message} onClose={() => setModal({...modal, isOpen: false})} />
        </div>
    );
}