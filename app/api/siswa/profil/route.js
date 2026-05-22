// app/api/siswa/profil/route.js
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    // 1. Pengecekan Token di Headers
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json(
        { message: "Token tidak ditemukan" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7); // Menghapus string "Bearer "

    // --- TAMBAHKAN PENGECEKAN INI ---
    if (!token || token === "null" || token === "undefined") {
      return Response.json(
        { message: "Sesi tidak valid, silakan login kembali" },
        { status: 401 }
      );
    }

    // 2. Verifikasi JWT Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    // 3. Validasi Role (Pastikan hanya Siswa yang bisa akses)
    if (decoded.role !== "SISWA") {
      return Response.json({ message: "Akses ditolak" }, { status: 403 });
    }

    // 4. Mengambil data Siswa beserta relasi User dan Kelas dari Database
    const siswa = await prisma.siswa.findUnique({
      where: { userId: decoded.id },
      include: {
        user: {
          select: {
            username: true,
            role: true,
            createdAt: true,
          },
        },
        kelas: {
          select: {
            namaKelas: true,
          },
        },
      },
    });

    // 5. Handling jika data di tabel Siswa tidak ada/belum diinput
    if (!siswa) {
      return Response.json(
        { message: "Data siswa tidak ditemukan" },
        { status: 404 }
      );
    }

    // 6. Mengirimkan Respons JSON ke Frontend
    // Kita gunakan `|| null` agar jika kolom tersebut belum kamu buat di database, 
    // sistem tidak error dan frontend tetap aman menerima nilai null.
    return Response.json({
      id: siswa.id,
      nama: siswa.nama,
      nis: siswa.nis,
      jk: siswa.jk || null,
      tempatLahir: siswa.tempatLahir || null,
      tanggalLahir: siswa.tanggalLahir || null,
      jurusan: siswa.jurusan || null,
      waliKelas: siswa.waliKelas || null,
      tahunMasuk: siswa.tahunMasuk || null,
      username: siswa.user?.username,
      role: siswa.user?.role,
      createdAt: siswa.user?.createdAt,
      kelas: siswa.kelas?.namaKelas || "Belum mendapat kelas",
    });

  } catch (error) {
    console.error("Error fetching siswa profile:", error);
    
    // Memberikan respons yang lebih spesifik jika error karena token expired/invalid
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return Response.json(
        { message: "Sesi telah berakhir, silakan login kembali" },
        { status: 401 }
      );
    }

    return Response.json(
      { message: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}