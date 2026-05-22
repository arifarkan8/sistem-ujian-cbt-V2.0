"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2 } from 'lucide-react';
import FeedbackModal from '@/app/components/FeedbackModal'; 

export default function EditSiswaPage() {
    const params = useParams();
    const router = useRouter();
    const idSiswa = params.id;

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [modal, setModal] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    const [formData, setFormData] = useState({
        nisn: '', nama: '', jk: '', tingkat: '', jurusan: '',
        tempatLahir: '', tanggalLahir: '', waliKelas: '', tahunMasuk: '', password: ''
    });

    useEffect(() => {
        const fetchSiswa = async () => {
            if (!idSiswa) return;
            try {
                const token = localStorage.getItem("cbt_token");
                const res = await fetch(`/api/admin/siswa/${idSiswa}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const result = await res.json();
                if (res.ok) {
                    const siswa = result.data;
                    setFormData({
                        nisn: siswa.nis || '', nama: siswa.nama || '', jk: siswa.jk || '', 
                        tingkat: siswa.tingkat || '', jurusan: siswa.jurusan || '',
                        tempatLahir: siswa.tempatLahir || '', tanggalLahir: siswa.tanggalLahir || '', 
                        waliKelas: siswa.waliKelas || '', tahunMasuk: siswa.tahunMasuk || '', password: ''
                    });
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSiswa();
    }, [idSiswa]);

    const handleChange = (e: any) => setFormData({ ...formData, [e.target.id]: e.target.value });

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/siswa/${idSiswa}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            const result = await res.json();
            if (res.ok) {
                setModal({ isOpen: true, type: 'success', message: result.message });
                setTimeout(() => router.push("/dashboard/admin/data-siswa"), 2000);
            } else {
                setModal({ isOpen: true, type: 'error', message: result.message });
            }
        } catch (error) {
            setModal({ isOpen: true, type: 'error', message: "Kesalahan jaringan" });
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="p-10 text-center"><Loader2 className="animate-spin inline text-emerald-600" /> Memuat data...</div>;

    return (
        <div className="space-y-6 max-w-4xl relative">
            <div>
                <Link href="/dashboard/admin/data-siswa" className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-medium mb-4">
                    <ArrowLeft size={20} /> <span>Kembali</span>
                </Link>
                <h1 className="text-2xl font-bold text-slate-800">Edit Data Siswa</h1>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
                <form onSubmit={handleUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">NISN (Tidak dapat diubah)</label>
                            <input type="text" id="nisn" value={formData.nisn} disabled className="w-full bg-slate-100 text-slate-500 px-4 py-2.5 border border-slate-200 rounded-lg cursor-not-allowed" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Nama Lengkap *</label>
                            <input type="text" id="nama" value={formData.nama} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Jenis Kelamin *</label>
                            <select id="jk" value={formData.jk} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none appearance-none">
                                <option value="">Pilih...</option><option value="L">Laki-laki</option><option value="P">Perempuan</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Tahun Masuk</label>
                            <input type="text" id="tahunMasuk" value={formData.tahunMasuk} onChange={handleChange} className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Tempat Lahir</label>
                            <input type="text" id="tempatLahir" value={formData.tempatLahir} onChange={handleChange} className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Tanggal Lahir</label>
                            <input type="date" id="tanggalLahir" value={formData.tanggalLahir} onChange={handleChange} className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Kelas *</label>
                            <select id="tingkat" value={formData.tingkat} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none appearance-none">
                                <option value="">Pilih...</option><option value="X">X</option><option value="XI">XI</option><option value="XII">XII</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-slate-700">Jurusan *</label>
                            <select id="jurusan" value={formData.jurusan} onChange={handleChange} required className="w-full bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none appearance-none">
                                <option value="">Pilih...</option>
                                <option value="Teknik Informatika">Teknik Informatika</option>
                                <option value="Desain Grafis">Desain Grafis</option>
                                <option value="Administrasi">Administrasi</option>
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700">Wali Kelas</label>
                            <input type="text" id="waliKelas" value={formData.waliKelas} onChange={handleChange} className="w-full md:w-1/2 bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>

                        <div className="space-y-2 md:col-span-2 pt-2 border-t border-slate-100">
                            <label className="block text-sm font-medium text-slate-700">Ubah Password (Opsional)</label>
                            <input type="text" id="password" value={formData.password} onChange={handleChange} placeholder="Kosongkan jika tidak ingin diubah" className="w-full md:w-1/2 bg-slate-50 text-slate-900 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                        <Link href="/dashboard/admin/data-siswa">
                            <button type="button" className="px-6 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors">
                                Batal
                            </button>
                        </Link>
                        <button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-lg disabled:opacity-70 shadow-lg shadow-emerald-600/20 font-medium transition-colors">
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>
            <FeedbackModal isOpen={modal.isOpen} type={modal.type} message={modal.message} onClose={() => setModal({...modal, isOpen: false})} />
        </div>
    );
}