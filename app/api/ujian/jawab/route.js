import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        const { sesiId, soalId, opsiValue } = await req.json();

        // 1. Cari data siswa
        const siswa = await prisma.siswa.findUnique({ where: { userId: decoded.id } });
        if (!siswa) return Response.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

        // 2. Cari rekaman ujianSiswa yang sedang aktif
        const ujianSiswa = await prisma.ujianSiswa.findFirst({
            where: { siswaId: siswa.id, sesiId: sesiId }
        });

        if (!ujianSiswa) return Response.json({ message: "Sesi ujian belum dimulai" }, { status: 400 });

        // 3. Simpan/Update jawaban ke tabel Jawaban agar termonitor oleh progres bar Guru
        const existingJawaban = await prisma.jawaban.findFirst({
            where: { ujianSiswaId: ujianSiswa.id, soalId: soalId }
        });

        // Catatan: Pastikan nama kolom 'opsi' di bawah ini sesuai dengan nama kolom di schema.prisma Anda
        // (Bisa jadi bernama 'jawaban', 'pilihan', atau 'opsi')
        if (existingJawaban) {
            await prisma.jawaban.update({
                where: { id: existingJawaban.id },
                data: { jawaban: opsiValue } // <-- Ubah 'jawaban' jika di database namanya berbeda
            });
        } else {
            await prisma.jawaban.create({
                data: {
                    ujianSiswaId: ujianSiswa.id,
                    soalId: soalId,
                    jawaban: opsiValue // <-- Ubah 'jawaban' jika di database namanya berbeda
                }
            });
        }

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error saving real-time answer:", error);
        return Response.json({ message: "Gagal sinkronisasi jawaban" }, { status: 500 });
    }
}