import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const verifyToken = (req) => {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) throw new Error("Unauthorized");
    return jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");
};

const generateRandomToken = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export async function GET(req) {
    try {
        verifyToken(req);
        const jadwal = await prisma.sesiUjian.findMany({
            include: { mapel: true, kelas: true },
            orderBy: { tanggalUjian: 'desc' }
        });
        return Response.json({ success: true, data: jadwal });
    } catch (error) {
        console.error("GET Error:", error);
        return Response.json({ message: "Gagal memuat data", error: error.message }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        verifyToken(req);
        const data = await req.json();

        // Validasi data: Pastikan semua field yang wajib tidak kosong
        if (!data.namaUjian || !data.mapelId || !data.kelasId || !data.tanggalUjian || !data.waktuMulai || !data.waktuSelesai) {
            return Response.json({ message: "Data tidak lengkap! Semua kolom harus diisi." }, { status: 400 });
        }

        const newJadwal = await prisma.sesiUjian.create({
            data: {
                namaUjian: data.namaUjian,
                mapelId: parseInt(data.mapelId),
                kelasId: parseInt(data.kelasId),
                tanggalUjian: data.tanggalUjian,
                waktuMulai: data.waktuMulai,
                waktuSelesai: data.waktuSelesai,
                status: "Menunggu",
                token: generateRandomToken() // Sekarang tidak akan error karena token sudah ada di schema
            }
        });
        
        return Response.json({ success: true, message: "Jadwal berhasil dibuat!", data: newJadwal });
    } catch (error) {
        console.error("POST Error:", error); 
        return Response.json({ message: "Terjadi kesalahan pada server.", error: error.message }, { status: 500 });
    }
}