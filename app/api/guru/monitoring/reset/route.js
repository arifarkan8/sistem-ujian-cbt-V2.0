import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) {
            return Response.json({ message: "Token tidak ditemukan" }, { status: 401 });
        }

        const token = authHeader.split(" ")[1];
        jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        // Menangkap ID UjianSiswa yang dikirim dari tombol "Keluarkan" di frontend
        const { idUjianSiswa } = await req.json();

        // 1. Cek keberadaan data peserta di sesi tersebut
        const record = await prisma.ujianSiswa.findUnique({
            where: { id: idUjianSiswa }
        });

        if (!record) {
            return Response.json({ message: "Data peserta sudah tidak ada" }, { status: 404 });
        }

        // 2. Hapus jawaban siswa di sesi ini agar bisa mengulang (Aman dari crash schema)
        try {
            await prisma.jawaban.deleteMany({
                where: { ujianSiswaId: idUjianSiswa }
            });
        } catch (e) {
            console.log("Info: Relasi jawaban mungkin berbeda, lanjut menghapus peserta.");
        }

        // 3. Hapus siswa dari status sedang ujian
        await prisma.ujianSiswa.delete({
            where: { id: idUjianSiswa }
        });

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error reset peserta:", error);
        return Response.json({ message: "Gagal mereset data peserta" }, { status: 500 });
    }
}