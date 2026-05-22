import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

// Fungsi pembantu untuk cek token
const verifyToken = (req) => {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) throw new Error("Unauthorized");
    return jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");
};

// 1. GET: Ambil semua data Kelas & Mapel
export async function GET(req) {
    try {
        verifyToken(req); // Amankan route
        const kelas = await prisma.kelas.findMany({ orderBy: { namaKelas: 'asc' } });
        const mapel = await prisma.mapel.findMany({ orderBy: { namaMapel: 'asc' } });
        return Response.json({ success: true, data: { kelas, mapel } });
    } catch (error) {
        console.error("Error GET Akademik:", error);
        return Response.json({ message: "Gagal memuat data. Cek terminal server." }, { status: 500 });
    }
}

// 2. POST: Tambah Data Baru
export async function POST(req) {
    try {
        verifyToken(req);
        const { type, data } = await req.json();
        
        if (type === 'kelas') {
            await prisma.kelas.create({ 
                data: { tingkat: data.tingkat, namaKelas: data.namaKelas, jurusan: data.jurusan } 
            });
        } else {
            await prisma.mapel.create({ 
                data: { kodeMapel: data.kodeMapel, namaMapel: data.namaMapel, kelompok: data.kelompok } 
            });
        }
        return Response.json({ success: true, message: "Data berhasil ditambahkan!" });
    } catch (error) {
        console.error("Error POST Akademik:", error);
        return Response.json({ message: "Gagal menambah data. Cek terminal server." }, { status: 500 });
    }
}

// 3. PUT: Edit Data
export async function PUT(req) {
    try {
        verifyToken(req);
        const { type, id, data } = await req.json();
        
        if (type === 'kelas') {
            await prisma.kelas.update({ 
                where: { id }, 
                data: { tingkat: data.tingkat, namaKelas: data.namaKelas, jurusan: data.jurusan } 
            });
        } else {
            await prisma.mapel.update({ 
                where: { id }, 
                data: { kodeMapel: data.kodeMapel, namaMapel: data.namaMapel, kelompok: data.kelompok } 
            });
        }
        return Response.json({ success: true, message: "Data berhasil diperbarui!" });
    } catch (error) {
        console.error("Error PUT Akademik:", error);
        return Response.json({ message: "Gagal memperbarui data" }, { status: 500 });
    }
}

// 4. DELETE: Hapus Data
export async function DELETE(req) {
    try {
        verifyToken(req);
        const url = new URL(req.url);
        const type = url.searchParams.get("type");
        const id = parseInt(url.searchParams.get("id"));

        if (type === 'kelas') {
            await prisma.kelas.delete({ where: { id } });
        } else {
            await prisma.mapel.delete({ where: { id } });
        }
        return Response.json({ success: true, message: "Data berhasil dihapus!" });
    } catch (error) {
        console.error("Error DELETE Akademik:", error);
        return Response.json({ message: "Gagal menghapus data" }, { status: 500 });
    }
}