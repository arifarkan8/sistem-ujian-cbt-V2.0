import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
    try {
        // Amankan route dengan token
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        // Gunakan await pada params (Aturan Next.js 15)
        const id = parseInt((await params).id);
        if (isNaN(id)) return Response.json({ message: "ID tidak valid" }, { status: 400 });

        // Tarik data Mapel beserta Guru dan seluruh Soal-nya
        const mapel = await prisma.mapel.findUnique({
            where: { id },
            include: {
                guru: true,
                soal: {
                    orderBy: { id: 'asc' } // Urutkan soal dari yang terlama dibuat
                }
            }
        });

        if (!mapel) return Response.json({ message: "Paket Soal tidak ditemukan" }, { status: 404 });
        
        return Response.json({ success: true, data: mapel });
    } catch (error) {
        console.error("Error GET Detail Bank Soal:", error);
        return Response.json({ message: "Gagal mengambil data detail soal" }, { status: 500 });
    }
}