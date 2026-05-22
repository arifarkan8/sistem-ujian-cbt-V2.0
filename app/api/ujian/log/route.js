import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        const { sesiId, pesan } = await req.json();

        // Cari data siswa yang curang
        const siswa = await prisma.siswa.findUnique({
            where: { userId: decoded.id }
        });

        if (!siswa) return Response.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

        // Simpan log kecurangan ke database sesuai dengan skema tabel
        await prisma.aktivitasLog.create({
            data: {
                userId: decoded.id, // Wajib diisi untuk merelasikan log dengan user
                aktivitas: `Peringatan: ${siswa.nama} ${pesan || 'terdeteksi keluar dari halaman ujian'} (Sesi ID: ${sesiId || 'Tidak diketahui'})`
            }
        });

        return Response.json({ success: true, message: "Log tersimpan" });
    } catch (error) {
        console.error("Error saving log:", error);
        return Response.json({ message: "Gagal menyimpan log" }, { status: 500 });
    }
}