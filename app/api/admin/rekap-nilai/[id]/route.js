import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
    try {
        // Keamanan Token
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        const id = parseInt((await params).id);
        
        const sesi = await prisma.sesiUjian.findUnique({
            where: { id },
            include: {
                mapel: true,
                kelas: { include: { siswa: true } },
                nilai: { include: { siswa: true } }
                // Kita hilangkan orderBy agar aman dari perbedaan nama kolom database
            }
        });

        if (!sesi) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });

        return Response.json({ success: true, data: sesi });
    } catch (error) {
        console.error("Error Detail Rekap:", error);
        return Response.json({ message: error.message }, { status: 500 });
    }
}