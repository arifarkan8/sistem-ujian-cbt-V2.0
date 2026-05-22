import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        const { sesiId, status } = await req.json();

        // Cari ID siswa berdasarkan userId dari token JWT
        const siswa = await prisma.siswa.findUnique({ where: { userId: decoded.id } });
        if (!siswa) return Response.json({ message: "Siswa tidak ditemukan" }, { status: 404 });

        // Cek apakah siswa sudah tercatat di sesi ujian ini
        const existingRecord = await prisma.ujianSiswa.findFirst({
            where: {
                siswaId: siswa.id,
                sesiId: sesiId
            }
        });

        // Jika sudah ada tinggal update statusnya, jika belum maka buat baru
        if (existingRecord) {
            await prisma.ujianSiswa.update({
                where: { id: existingRecord.id },
                data: { status: status }
            });
        } else {
            await prisma.ujianSiswa.create({
                data: {
                    siswaId: siswa.id,
                    sesiId: sesiId,
                    status: status
                }
            });
        }

        return Response.json({ success: true });
    } catch (error) {
        console.error("Error update status ujianSiswa:", error);
        return Response.json({ message: "Gagal update status ujian" }, { status: 500 });
    }
}