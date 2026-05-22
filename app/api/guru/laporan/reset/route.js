import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

        const token = authHeader.split(" ")[1];
        jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        // Hapus semua data di tabel nilai
        await prisma.nilai.deleteMany({});
        
        // Opsional: Jika Anda ingin mereset TOTAL (termasuk jawaban dan status ujian)
        // hilangkan tanda komentar (//) pada dua baris di bawah ini:
        // await prisma.jawaban.deleteMany({});
        // await prisma.ujianSiswa.deleteMany({});

        return Response.json({ success: true, message: "Semua data laporan berhasil dihapus." });
    } catch (error) {
        console.error("Error reset laporan:", error);
        return Response.json({ message: "Gagal menghapus data laporan" }, { status: 500 });
    }
}