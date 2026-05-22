"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Edit, Trash2, X, Save, Loader2, CheckCircle2 } from 'lucide-react';
import DeleteConfirmModal from '@/app/components/DeleteConfirmModal';
import FeedbackModal from '@/app/components/FeedbackModal';

export default function EditBankSoalPage() {
    const params = useParams();
    const idPaket = params.id;

    const [paket, setPaket] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Modal Edit Soal
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [formSoal, setFormSoal] = useState({ id: 0, pertanyaan: '', opsiA: '', opsiB: '', opsiC: '', opsiD: '', jawabanBenar: 'A' });
    const [isSaving, setIsSaving] = useState(false);

    // Modal Hapus Soal
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSoalId, setSelectedSoalId] = useState<number | null>(null);

    // PERBAIKAN: Menghapus "as 'success' | 'error'" agar aman dari error parser
    const [feedback, setFeedback] = useState({ isOpen: false, type: 'success', message: '' });

    const fetchDetail = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/bank-soal/${idPaket}`, { headers: { "Authorization": `Bearer ${token}` } });
            const result = await res.json();
            if (res.ok) setPaket(result.data);
        } catch (error) {
            console.error("Error loading detail:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { if (idPaket) fetchDetail(); }, [idPaket]);

    // Buka Modal Edit
    const openEditModal = (soal: any) => {
        setFormSoal({
            id: soal.id, pertanyaan: soal.pertanyaan, opsiA: soal.opsiA,
            opsiB: soal.opsiB, opsiC: soal.opsiC, opsiD: soal.opsiD, jawabanBenar: soal.jawabanBenar
        });
        setIsEditModalOpen(true);
    };

    // Eksekusi Simpan Edit
    const handleUpdateSoal = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/soal/${formSoal.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(formSoal)
            });
            const result = await res.json();
            setIsEditModalOpen(false);
            setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
            if (res.ok) fetchDetail(); // Refresh data
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Koneksi gagal" });
        } finally {
            setIsSaving(false);
        }
    };

    // Eksekusi Hapus Soal
    const handleDeleteSoal = async () => {
        if (!selectedSoalId) return;
        try {
            const token = localStorage.getItem("cbt_token");
            const res = await fetch(`/api/admin/soal/${selectedSoalId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await res.json();
            setFeedback({ isOpen: true, type: res.ok ? 'success' : 'error', message: result.message });
            if (res.ok) fetchDetail();
        } catch (error) {
            setFeedback({ isOpen: true, type: 'error', message: "Koneksi gagal" });
        }
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin inline text-emerald-600 mb-2" size={32} /><p className="text-slate-500">Memuat rincian paket soal...</p></div>;
    if (!paket) return <div className="p-20 text-center text-red-500 font-bold">Data paket soal tidak ditemukan.</div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-10 relative">
            <div>
                <Link href={`/dashboard/admin/bank-soal/detail/${idPaket}`} className="inline-flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors font-medium mb-4">
                    <ArrowLeft size={20} /> <span>Kembali ke Detail</span>
                </Link>
                <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Mode Moderasi - {paket.namaMapel}</h1>
                <p className="text-slate-500 mt-2 font-medium">Ubah atau hapus soal yang dianggap tidak sesuai.</p>
            </div>

            <div className="space-y-6 mt-8">
                {paket.soal?.length === 0 ? (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-500 font-medium">Belum ada butir soal.</div>
                ) : (
                    paket.soal?.map((q: any, index: number) => {
                        const opsi = [
                            { id: 'A', teks: q.opsiA }, { id: 'B', teks: q.opsiB },
                            { id: 'C', teks: q.opsiC }, { id: 'D', teks: q.opsiD }
                        ];

                        return (
                            <div key={q.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm transition-all hover:shadow-md">
                                <div className="flex items-center justify-between gap-3 mb-4 border-b border-slate-100 pb-4">
                                    <div className="bg-emerald-100 text-emerald-700 font-black px-3 py-1.5 rounded-lg text-sm">
                                        Soal No. {index + 1}
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => openEditModal(q)} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-bold transition-colors">
                                            <Edit size={16} /> Edit
                                        </button>
                                        <button onClick={() => { setSelectedSoalId(q.id); setIsDeleteModalOpen(true); }} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-sm font-bold transition-colors">
                                            <Trash2 size={16} /> Hapus
                                        </button>
                                    </div>
                                </div>
                                <p className="text-slate-900 font-medium leading-relaxed mb-4 whitespace-pre-line">{q.pertanyaan}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {opsi.map((opt) => (
                                        <div key={opt.id} className={`flex items-start gap-3 p-3 rounded-xl border ${opt.id === q.jawabanBenar ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}>
                                            <span className={`font-black w-6 h-6 flex items-center justify-center rounded-md shrink-0 text-xs ${opt.id === q.jawabanBenar ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>{opt.id}</span>
                                            <span className="text-sm font-medium text-slate-800">{opt.teks}</span>
                                            {opt.id === q.jawabanBenar && <CheckCircle2 size={16} className="text-emerald-600 ml-auto shrink-0" />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* MODAL EDIT SOAL */}
            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-slate-800">Edit Butir Soal</h3>
                            <button onClick={() => setIsEditModalOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                            <form id="editSoalForm" onSubmit={handleUpdateSoal} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700">Teks Pertanyaan</label>
                                    <textarea required rows={4} value={formSoal.pertanyaan} onChange={(e) => setFormSoal({ ...formSoal, pertanyaan: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {['A', 'B', 'C', 'D'].map((opt) => (
                                        <div key={opt} className="space-y-1">
                                            <label className="text-xs font-bold text-slate-500">Opsi {opt}</label>
                                            <input required type="text" value={(formSoal as any)[`opsi${opt}`]} onChange={(e) => setFormSoal({ ...formSoal, [`opsi${opt}`]: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-2 pt-2 border-t border-slate-100">
                                    <label className="text-sm font-bold text-slate-700">Kunci Jawaban Benar</label>
                                    <select required value={formSoal.jawabanBenar} onChange={(e) => setFormSoal({ ...formSoal, jawabanBenar: e.target.value })} className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 outline-none">
                                        <option value="A">Opsi A</option><option value="B">Opsi B</option><option value="C">Opsi C</option><option value="D">Opsi D</option>
                                    </select>
                                </div>
                            </form>
                        </div>
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 shrink-0">
                            <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-medium hover:bg-slate-100">Batal</button>
                            <button form="editSoalForm" type="submit" disabled={isSaving} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-lg shadow-emerald-600/20 flex items-center gap-2">
                                {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Simpan Soal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <DeleteConfirmModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleDeleteSoal} />
            <FeedbackModal
                isOpen={feedback.isOpen}
                type={feedback.type === 'error' ? 'error' : 'success'}
                message={feedback.message}
                onClose={() => setFeedback({ ...feedback, isOpen: false })}
            />
        </div>
    );
}