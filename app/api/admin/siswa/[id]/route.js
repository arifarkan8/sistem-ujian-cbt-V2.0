import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function GET(req, { params }) {
    try {
        const id = parseInt((await params).id);
        const siswa = await prisma.siswa.findUnique({
            where: { id: id },
            include: { kelas: true }
        });
        if (!siswa) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });
        return Response.json({ success: true, data: siswa });
    } catch (error) {
        return Response.json({ message: "Gagal mengambil data" }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        const id = parseInt((await params).id);
        const data = await req.json();

        const siswaLama = await prisma.siswa.findUnique({ where: { id: id } });
        if (!siswaLama) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });

        // Manajemen Kelas (Pencarian dan Pembuatan yang Diperbaiki)
        let kelasRecord = await prisma.kelas.findFirst({ 
            where: { 
                tingkat: data.tingkat,
                jurusan: data.jurusan
            } 
        });

        if (!kelasRecord) {
            kelasRecord = await prisma.kelas.create({ 
                data: { 
                    namaKelas: `${data.tingkat} ${data.jurusan}`,
                    tingkat: data.tingkat,
                    jurusan: data.jurusan
                } 
            });
        }

        // Update database (Tanpa alamat)
        await prisma.siswa.update({
            where: { id: id },
            data: {
                nama: data.nama,
                jk: data.jk,
                tingkat: data.tingkat,
                jurusan: data.jurusan,
                tempatLahir: data.tempatLahir,
                tanggalLahir: data.tanggalLahir,
                waliKelas: data.waliKelas,
                tahunMasuk: data.tahunMasuk,
                kelasId: kelasRecord.id
            }
        });

        if (data.password && data.password.trim() !== "") {
            const hashedPassword = await bcrypt.hash(data.password, 10);
            await prisma.user.update({
                where: { id: siswaLama.userId },
                data: { password: hashedPassword }
            });
        }

        return Response.json({ success: true, message: "Data siswa berhasil diperbarui!" });
    } catch (error) {
        console.error("Error update siswa:", error);
        return Response.json({ message: "Gagal memperbarui data" }, { status: 500 });
    }
}

export async function DELETE(req, { params }) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        const id = parseInt((await params).id);
        const siswa = await prisma.siswa.findUnique({ where: { id: id } });
        if (!siswa) return Response.json({ message: "Data tidak ditemukan" }, { status: 404 });

        await prisma.user.delete({ where: { id: siswa.userId } });
        return Response.json({ success: true, message: "Data siswa berhasil dihapus!" });
    } catch (error) {
        return Response.json({ message: "Gagal menghapus data" }, { status: 500 });
    }
}