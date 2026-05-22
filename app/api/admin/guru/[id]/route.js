import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// 1. GET: Ambil satu data guru untuk diisi ke form Edit
export async function GET(req, { params }) {
    try {
        // PERBAIKAN: Gunakan await karena params adalah Promise di Next.js 15+
        const id = parseInt((await params).id);
        
        if (isNaN(id)) {
            return Response.json({ message: "ID tidak valid" }, { status: 400 });
        }

        const guru = await prisma.guru.findUnique({
            where: { id: id },
            include: { mapel: true }
        });

        if (!guru) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });
        return Response.json({ success: true, data: guru });
    } catch (error) {
        return Response.json({ message: "Gagal mengambil data" }, { status: 500 });
    }
}

// 2. PUT: Simpan perubahan (Update)
export async function PUT(req, { params }) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        // PERBAIKAN: Gunakan await pada params
        const id = parseInt((await params).id);
        
        if (isNaN(id)) {
            return Response.json({ message: "ID tidak valid" }, { status: 400 });
        }

        const data = await req.json();

        const guruLama = await prisma.guru.findUnique({ where: { id: id } });
        if (!guruLama) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });

        await prisma.guru.update({
            where: { id: id },
            data: {
                nama: data.nama,
                jk: data.jk,
                jabatan: data.jabatan,
                statusPegawai: data.statusPegawai,
                email: data.email,
            }
        });

        if (data.password && data.password.trim() !== "") {
            const hashedPassword = await bcrypt.hash(data.password, 10);
            await prisma.user.update({
                where: { id: guruLama.userId },
                data: { password: hashedPassword }
            });
        }

        return Response.json({ success: true, message: "Data guru berhasil diperbarui!" });
    } catch (error) {
        console.error("Error update guru:", error);
        return Response.json({ message: "Gagal memperbarui data" }, { status: 500 });
    }
}

// 3. DELETE: Hapus Data Guru
export async function DELETE(req, { params }) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        // PERBAIKAN: Gunakan await pada params
        const id = parseInt((await params).id);
        
        if (isNaN(id)) {
            return Response.json({ message: "ID tidak valid" }, { status: 400 });
        }
        
        const guru = await prisma.guru.findUnique({ where: { id: id } });
        if (!guru) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });

        await prisma.user.delete({
            where: { id: guru.userId }
        });

        return Response.json({ success: true, message: "Data guru berhasil dihapus!" });
    } catch (error) {
        console.error("Error delete guru:", error);
        return Response.json({ message: "Gagal menghapus data" }, { status: 500 });
    }
}