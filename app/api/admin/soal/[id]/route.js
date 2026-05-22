import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

const verifyToken = (req) => {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) throw new Error("Unauthorized");
    return jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");
};

// PUT: Simpan Perubahan Butir Soal
export async function PUT(req, { params }) {
    try {
        verifyToken(req);
        const id = parseInt((await params).id);
        const data = await req.json();

        await prisma.soal.update({
            where: { id },
            data: {
                pertanyaan: data.pertanyaan,
                opsiA: data.opsiA,
                opsiB: data.opsiB,
                opsiC: data.opsiC,
                opsiD: data.opsiD,
                jawabanBenar: data.jawabanBenar
            }
        });
        return Response.json({ success: true, message: "Soal berhasil diperbarui!" });
    } catch (error) {
        console.error("Error Edit Soal:", error);
        return Response.json({ message: "Gagal memperbarui soal" }, { status: 500 });
    }
}

// DELETE: Hapus Butir Soal
export async function DELETE(req, { params }) {
    try {
        verifyToken(req);
        const id = parseInt((await params).id);
        await prisma.soal.delete({ where: { id } });
        return Response.json({ success: true, message: "Soal berhasil dihapus!" });
    } catch (error) {
        console.error("Error Hapus Soal:", error);
        return Response.json({ message: "Gagal menghapus soal" }, { status: 500 });
    }
}