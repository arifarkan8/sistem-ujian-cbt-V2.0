import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const verifyToken = (req) => {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) throw new Error("Unauthorized");
    return jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");
};

// 1. GET: Ambil Data Bank Soal dari tabel Mapel
export async function GET(req) {
    try {
        verifyToken(req);
        
        // Tarik data mapel beserta info Guru dan hitung total Soal-nya
        const mapelList = await prisma.mapel.findMany({
            include: {
                guru: true,
                _count: {
                    select: { soal: true }
                }
            },
            orderBy: { namaMapel: 'asc' }
        });

        // Format datanya agar pas dengan UI Frontend
        const formattedData = mapelList.map(m => ({
            id: m.id,
            kode: m.kodeMapel || "-",
            mapel: m.namaMapel,
            guru: m.guru?.nama || "Belum diatur",
            jumlahSoal: m._count.soal,
            status: m._count.soal > 0 ? "Siap Uji" : "Draft" // Status otomatis
        }));

        return Response.json({ success: true, data: formattedData });
    } catch (error) {
        console.error("Error GET Bank Soal:", error);
        return Response.json({ message: "Gagal memuat data bank soal." }, { status: 500 });
    }
}

// 2. DELETE: Hapus Paket Soal (Mapel)
export async function DELETE(req) {
    try {
        verifyToken(req);
        const url = new URL(req.url);
        const id = parseInt(url.searchParams.get("id"));

        if (isNaN(id)) return Response.json({ message: "ID tidak valid" }, { status: 400 });

        // Karena di schema relasi Soal ke Mapel adalah Cascade, 
        // menghapus Mapel akan otomatis menghapus semua Soal di dalamnya.
        await prisma.mapel.delete({
            where: { id }
        });

        return Response.json({ success: true, message: "Paket soal beserta isinya berhasil dihapus!" });
    } catch (error) {
        console.error("Error DELETE Bank Soal:", error);
        return Response.json({ message: "Gagal menghapus paket soal." }, { status: 500 });
    }
}