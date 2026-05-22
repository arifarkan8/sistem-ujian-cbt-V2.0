import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        const siswa = await prisma.siswa.findMany({
            orderBy: { nama: 'asc' },
            include: { user: true, kelas: true }
        });
        return Response.json({ success: true, data: siswa });
    } catch (error) {
        return Response.json({ message: "Gagal mengambil data" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Akses ditolak" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        const data = await req.json();

        // Validasi NISN ganda
        const existingUser = await prisma.user.findUnique({ where: { username: data.nisn } });
        if (existingUser) return Response.json({ message: "NISN ini sudah terdaftar!" }, { status: 400 });

        // Manajemen Kelas (Pencarian dan Pembuatan yang Diperbaiki)
        let kelasRecord = await prisma.kelas.findFirst({ 
            where: { 
                tingkat: data.tingkat,
                jurusan: data.jurusan
            } 
        });
        
        // Jika kelas tidak ditemukan, buat kelas baru beserta datanya secara lengkap
        if (!kelasRecord) {
            kelasRecord = await prisma.kelas.create({ 
                data: { 
                    namaKelas: `${data.tingkat} ${data.jurusan}`,
                    tingkat: data.tingkat,
                    jurusan: data.jurusan
                } 
            });
        }

        const hashedPassword = await bcrypt.hash(data.password || "123456", 10);

        // Insert ke database (Tanpa alamat)
        await prisma.user.create({
            data: {
                username: data.nisn,
                password: hashedPassword,
                role: "SISWA",
                siswa: {
                    create: {
                        nama: data.nama,
                        nis: data.nisn,
                        jk: data.jk,
                        tingkat: data.tingkat,
                        jurusan: data.jurusan,
                        tempatLahir: data.tempatLahir,
                        tanggalLahir: data.tanggalLahir,
                        waliKelas: data.waliKelas,
                        tahunMasuk: data.tahunMasuk,
                        kelasId: kelasRecord.id
                    }
                }
            }
        });

        return Response.json({ success: true, message: "Data siswa berhasil ditambahkan!" });
    } catch (error) {
        console.error("Error tambah siswa:", error);
        return Response.json({ message: "Gagal menyimpan data ke database" }, { status: 500 });
    }
}