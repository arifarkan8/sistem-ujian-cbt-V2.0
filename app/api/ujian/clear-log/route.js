import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Token tidak ditemukan" }, { status: 401 });

        const token = authHeader.split(" ")[1];
        jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        // Hapus log dengan penanganan error spesifik database
        try {
            await prisma.aktivitasLog.deleteMany({});
            return Response.json({ success: true, message: "Log berhasil dibersihkan" });
        } catch (dbError) {
            console.error("Prisma Error:", dbError);
            return Response.json({ message: "Gagal menghapus di database. Pastikan nama tabel aktivitasLog benar." }, { status: 500 });
        }
    } catch (error) {
        console.error("Auth Error:", error);
        return Response.json({ message: "Sesi login tidak valid" }, { status: 500 });
    }
}