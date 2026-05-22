import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
    try {
        const id = parseInt((await params).id);
        const jadwal = await prisma.sesiUjian.findUnique({ where: { id } });
        if (!jadwal) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });
        return Response.json({ success: true, data: jadwal });
    } catch (error) {
        return Response.json({ message: "Gagal memuat data" }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    try {
        const id = parseInt((await params).id);
        const data = await req.json();
        await prisma.sesiUjian.update({
            where: { id },
            data: {
                namaUjian: data.namaUjian, mapelId: parseInt(data.mapelId), kelasId: parseInt(data.kelasId),
                tanggalUjian: data.tanggalUjian, waktuMulai: data.waktuMulai, waktuSelesai: data.waktuSelesai, status: data.status
            }
        });
        return Response.json({ success: true, message: "Jadwal diperbarui!" });
    } catch (error) {
        return Response.json({ message: "Gagal memperbarui jadwal" }, { status: 500 });
    }
}

export async function DELETE(req, { params }) {
    try {
        const id = parseInt((await params).id);
        await prisma.sesiUjian.delete({ where: { id } });
        return Response.json({ success: true, message: "Jadwal dihapus!" });
    } catch (error) {
        return Response.json({ message: "Gagal menghapus jadwal" }, { status: 500 });
    }
}