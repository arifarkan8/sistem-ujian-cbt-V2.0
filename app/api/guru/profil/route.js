// app/api/guru/profil/route.js
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Token tidak ditemukan" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    if (decoded.role?.toUpperCase() !== "GURU") {
      return Response.json({ message: "Akses ditolak, Anda bukan Guru!" }, { status: 403 });
    }

    // Ubah nama variabel menjadi userData agar tidak bingung dengan nama relasinya
    const userData = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        guru: true, // <-- UBAH DI SINI: Sesuaikan dengan saran dari terminal
      },
    });

    if (!userData) {
      return Response.json({ message: "User tidak ditemukan" }, { status: 404 });
    }

    // Satukan data user dan data spesifik gurunya
    // Satukan data user dan data spesifik gurunya
    const profileData = {
      id: userData.id,
      
      // PERBAIKAN: Cek isi tabel Guru dulu, kalau kosong baru lari ke tabel User
      nama: userData.guru?.nama || userData.name || userData.nama || "Nama Tidak Tersedia", 
      email: userData.guru?.email || userData.email || "-",
      
      username: userData.username,
      role: userData.role,
      createdAt: userData.createdAt,
      
      // Data Relasi Guru
      nip: userData.guru?.nip || "-",
      jk: userData.guru?.jk || "-",
      jabatan: userData.guru?.jabatan || "Tenaga Pengajar",
      statusPegawai: userData.guru?.statusPegawai || "GTT/PTT",
    };
    
    return Response.json(profileData, { status: 200 });

  } catch (error) {
    console.error("Error di API Profil Guru:", error);
    return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}