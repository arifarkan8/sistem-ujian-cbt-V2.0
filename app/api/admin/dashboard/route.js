import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        // Amankan route dengan token
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        // 1. Ambil Statistik
        const totalSiswa = await prisma.siswa.count();
        const totalGuru = await prisma.guru.count();
        const ujianAktif = await prisma.sesiUjian.count({
            where: { status: 'Berjalan' }
        });
        const totalBankSoal = await prisma.soal.count(); 

        // 2. Ambil Jadwal Ujian Terbaru
        const jadwalTerbaru = await prisma.sesiUjian.findMany({
            include: { mapel: true, kelas: true },
            orderBy: { tanggalUjian: 'desc' },
            take: 4
        });

        // 3. Ambil Log Aktivitas (BENAR: gunakan 'waktu')
        const logTerbaru = await prisma.aktivitasLog.findMany({
            include: { 
                user: true // Ambil data user agar kita tahu siapa yang melakukan aktivitas
            },
            orderBy: { waktu: 'desc' }, // <-- Diperbaiki di sini
            take: 5 // Ambil 5 aktivitas terbaru
        });

        return Response.json({
            success: true,
            data: {
                stats: { totalSiswa, totalGuru, ujianAktif, totalBankSoal },
                jadwal: jadwalTerbaru,
                logs: logTerbaru // <-- Kirim log ke frontend
            }
        });
    } catch (error) {
        console.error("Error Dashboard API:", error);
        return Response.json({ message: "Gagal memuat data dashboard" }, { status: 500 });
    }
}