"use client";

import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, X, Loader2 } from 'lucide-react';
import DeleteConfirmModal from '@/app/components/DeleteConfirmModal';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function DataAkademikPage() {
    const [activeTab, setActiveTab] = useState<'kelas' | 'mapel'>('kelas');
    const [isLoading, setIsLoading] = useState(true);
    
    // Data States
    const [dataKelas, setDataKelas] = useState<any[]>([]);
    const [dataMapel, setDataMapel] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [isKelasModalOpen, setIsKelasModalOpen] = useState(false);
    const [isMapelModalOpen, setIsMapelModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    
    const [editingId, setEditingId] = useState<number | null>(null);
    const [deleteInfo, setDeleteInfo] = useState({ id: 0, type: '' });
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success' as 'success'|'error', message: '' });

    // Form States
    const [formKelas, setFormKelas] = useState({ tingkat: '', namaKelas: '', jurusan: '' });
    const [formMapel, setFormMapel] = useState({ kodeMapel: '', namaMapel: '', kelompok: '' });

    // --- FETCH DATA ---
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch('/api/admin/akademik', {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const result = await res.json();
            if (result.success) {
                setDataKelas(result.data.kelas || []);
                setDataMapel(result.data.mapel || []);
            } else {
                console.error(result.message);
            }
        } catch (error) {
            console.error("Gagal koneksi ke API:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- HANDLERS UNTUK KELAS ---
    const openKelasModal = (kelas: any = null) => {
        if (kelas) {
            setEditingId(kelas.id);
            setFormKelas({ tingkat: kelas.tingkat || '', namaKelas: kelas.namaKelas || '', jurusan: kelas.jurusan || '' });
        } else {
            setEditingId(null);
            setFormKelas({ tingkat: '', namaKelas: '', jurusan: '' });
        }
        setIsKelasModalOpen(true);
    };

    const submitKelas = async (e: React.FormEvent) => {
        e.preventDefault();
        const method = editingId ? 'PUT' : 'POST';
        const body = { type: 'kelas', id: editingId, data: formKelas };
        const token = localStorage.getItem("cbt_token");
        
        const res = await fetch('/api/admin/akademik', {
            method, 
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, 
            body: JSON.stringify(body)
        });
        const result = await res.json();
        
        setIsKelasModalOpen(false);
        setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
        if (res.ok) fetchData();
    };

    // --- HANDLERS UNTUK MAPEL ---
    const openMapelModal = (mapel: any = null) => {
        if (mapel) {
            setEditingId(mapel.id);
            setFormMapel({ kodeMapel: mapel.kodeMapel || '', namaMapel: mapel.namaMapel || '', kelompok: mapel.kelompok || '' });
        } else {
            setEditingId(null);
            setFormMapel({ kodeMapel: '', namaMapel: '', kelompok: '' });
        }
        setIsMapelModalOpen(true);
    };

    const submitMapel = async (e: React.FormEvent) => {
        e.preventDefault();
        const method = editingId ? 'PUT' : 'POST';
        const body = { type: 'mapel', id: editingId, data: formMapel };
        const token = localStorage.getItem("cbt_token");
        
        const res = await fetch('/api/admin/akademik', {
            method, 
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, 
            body: JSON.stringify(body)
        });
        const result = await res.json();
        
        setIsMapelModalOpen(false);
        setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
        if (res.ok) fetchData();
    };

    // --- DELETE HANDLER ---
    const handleDelete = async () => {
        const token = localStorage.getItem("cbt_token");
        const res = await fetch(`/api/admin/akademik?type=${deleteInfo.type}&id=${deleteInfo.id}`, { 
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await res.json();
        setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
        if (res.ok) fetchData();
    };

    // --- FILTER ---
    const filteredKelas = dataKelas.filter(k => k.namaKelas?.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredMapel = dataMapel.filter(m => m.namaMapel?.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="space-y-6 relative">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Master Data Akademik</h1>
                <p className="text-slate-500 mt-1">Kelola referensi data kelas dan mata pelajaran untuk sistem CBT.</p>
            </div>

            <div className="border-b border-slate-200">
                <nav className="-mb-px flex space-x-8">
                    <button onClick={() => setActiveTab('kelas')} className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${activeTab === 'kelas' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Data Kelas</button>
                    <button onClick={() => setActiveTab('mapel')} className={`py-4 px-1 border-b-2 font-semibold text-sm transition-colors ${activeTab === 'mapel' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>Mata Pelajaran</button>
                </nav>
            </div>

            <div className="mt-6">
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full sm:w-96">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Search className="h-5 w-5 text-slate-400" /></div>
                            <input type="text" placeholder={`Cari Nama ${activeTab === 'kelas' ? 'Kelas' : 'Mapel'}...`} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-white pl-10 pr-4 py-2 text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500" />
                        </div>
                        <button onClick={() => activeTab === 'kelas' ? openKelasModal() : openMapelModal()} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm">
                            <Plus size={20} /> <span>Tambah {activeTab === 'kelas' ? 'Kelas' : 'Mapel'}</span>
                        </button>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-center w-16">No</th>
                                        {activeTab === 'kelas' ? (
                                            <><th className="px-6 py-4 font-semibold">Tingkat</th><th className="px-6 py-4 font-semibold">Nama Kelas</th><th className="px-6 py-4 font-semibold">Jurusan</th></>
                                        ) : (
                                            <><th className="px-6 py-4 font-semibold">Kode Mapel</th><th className="px-6 py-4 font-semibold">Nama Mata Pelajaran</th><th className="px-6 py-4 font-semibold">Kelompok</th></>
                                        )}
                                        <th className="px-6 py-4 font-semibold text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700">
                                    {isLoading ? <tr><td colSpan={5} className="py-10 text-center"><Loader2 className="animate-spin mx-auto text-emerald-600"/></td></tr> : null}
                                    {!isLoading && activeTab === 'kelas' && filteredKelas.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-slate-500">Data kelas kosong</td></tr> : null}
                                    {!isLoading && activeTab === 'kelas' && filteredKelas.map((k, idx) => (
                                        <tr key={k.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 text-center">{idx + 1}</td><td className="px-6 py-4">{k.tingkat || "-"}</td><td className="px-6 py-4 font-bold text-slate-800">{k.namaKelas}</td><td className="px-6 py-4">{k.jurusan || "-"}</td>
                                            <td className="px-6 py-4 text-center">
                                                <button onClick={() => openKelasModal(k)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg mr-2"><Edit size={18} /></button>
                                                <button onClick={() => { setDeleteInfo({ id: k.id, type: 'kelas' }); setIsDeleteModalOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                    
                                    {!isLoading && activeTab === 'mapel' && filteredMapel.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-slate-500">Data mapel kosong</td></tr> : null}
                                    {!isLoading && activeTab === 'mapel' && filteredMapel.map((m, idx) => (
                                        <tr key={m.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 text-center">{idx + 1}</td><td className="px-6 py-4 font-mono">{m.kodeMapel || "-"}</td><td className="px-6 py-4 font-bold text-slate-800">{m.namaMapel}</td><td className="px-6 py-4">{m.kelompok || "-"}</td>
                                            <td className="px-6 py-4 text-center">
                                                <button onClick={() => openMapelModal(m)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg mr-2"><Edit size={18} /></button>
                                                <button onClick={() => { setDeleteInfo({ id: m.id, type: 'mapel' }); setIsDeleteModalOpen(true); }} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODAL KELAS --- */}
            {isKelasModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between bg-slate-50">
                            <h3 className="font-bold text-slate-800">{editingId ? 'Edit Data Kelas' : 'Tambah Data Kelas'}</h3>
                            <button onClick={() => setIsKelasModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                        </div>
                        <form onSubmit={submitKelas} className="p-6 space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700">Tingkat</label>
                                <select required value={formKelas.tingkat} onChange={(e) => setFormKelas({...formKelas, tingkat: e.target.value})} className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1">
                                    <option value="">Pilih Tingkat</option><option value="X">X</option><option value="XI">XI</option><option value="XII">XII</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700">Nama Kelas</label>
                                <input required type="text" value={formKelas.namaKelas} onChange={(e) => setFormKelas({...formKelas, namaKelas: e.target.value})} placeholder="Contoh: X-RPL 1" className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700">Jurusan</label>
                                <input required type="text" value={formKelas.jurusan} onChange={(e) => setFormKelas({...formKelas, jurusan: e.target.value})} placeholder="Contoh: Rekayasa Perangkat Lunak" className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1" />
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsKelasModalOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50">Batal</button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL MAPEL --- */}
            {isMapelModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between bg-slate-50">
                            <h3 className="font-bold text-slate-800">{editingId ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</h3>
                            <button onClick={() => setIsMapelModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600"/></button>
                        </div>
                        <form onSubmit={submitMapel} className="p-6 space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700">Kode Mapel</label>
                                <input required type="text" value={formMapel.kodeMapel} onChange={(e) => setFormMapel({...formMapel, kodeMapel: e.target.value})} placeholder="Contoh: MP-01" className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700">Nama Mata Pelajaran</label>
                                <input required type="text" value={formMapel.namaMapel} onChange={(e) => setFormMapel({...formMapel, namaMapel: e.target.value})} placeholder="Contoh: Pemrograman Web" className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700">Kelompok</label>
                                <select required value={formMapel.kelompok} onChange={(e) => setFormMapel({...formMapel, kelompok: e.target.value})} className="w-full bg-white px-4 py-2 text-slate-900 border border-slate-300 rounded-lg outline-none focus:border-emerald-500 mt-1">
                                    <option value="">Pilih Kelompok</option><option value="Umum">Umum</option><option value="Kejuruan">Kejuruan</option><option value="Muatan Lokal">Muatan Lokal</option>
                                </select>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsMapelModalOpen(false)} className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg font-medium hover:bg-slate-50">Batal</button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <DeleteConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDelete} />
            <FeedbackModal isOpen={feedback.isOpen} type={feedback.type} message={feedback.message} onClose={() => setFeedback({...feedback, isOpen: false})} />
        </div>
    );
}