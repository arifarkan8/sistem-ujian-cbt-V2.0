import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        // Menangkap pesan aktivitas dari halaman ujian siswa
        const { aktivitas } = await req.json();

        // Menyimpan catatan aktivitas ke database agar bisa dibaca oleh CCTV Guru
        await prisma.aktivitasLog.create({
            data: {
                userId: decoded.id,
                aktivitas: aktivitas,
                waktu: new Date(),
            },
        });

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error saving log:", error);
        return Response.json({ message: "Gagal menyimpan log" }, { status: 500 });
    }
}