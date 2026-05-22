import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    // 1. Cek Token Login (Siswa yang sedang login)
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Anda belum login" }, { status: 401 });
    }
    
    const tokenLogin = authHeader.substring(7);
    const decoded = jwt.verify(tokenLogin, process.env.JWT_SECRET || "secret_dev");

    if (decoded.role !== "SISWA") {
      return Response.json({ message: "Akses ditolak" }, { status: 403 });
    }

    // Ambil data siswa berdasarkan token login
    const siswaData = await prisma.siswa.findUnique({
      where: { userId: decoded.id }
    });

    if (!siswaData) {
      return Response.json({ message: "Siswa tidak ditemukan" }, { status: 404 });
    }

    // 2. Ambil token ujian dari input form frontend
    const { token } = await req.json();
    if (!token) {
      return Response.json({ message: "Token ujian diperlukan" }, { status: 400 });
    }

    // 3. Cari sesi ujian berdasarkan token yang diinput
    const sesi = await prisma.sesiUjian.findFirst({
      where: { token },
      include: { mapel: true },
    });

    if (!sesi) {
      return Response.json({ message: "Token ujian tidak valid" }, { status: 404 });
    }

    // 4. Cek apakah waktu admin harian masih aktif
    const now = new Date();
    const waktuMulaiSesi = new Date(sesi.waktuMulai); // Pastikan format tanggal di DB bisa diparsing
    const waktuSelesaiSesi = new Date(sesi.waktuSelesai);

    if (now < waktuMulaiSesi || now > waktuSelesaiSesi) {
      return Response.json({ message: "Jadwal ujian ini sedang tidak aktif" }, { status: 403 });
    }

    // 5. [LOGIKA KUNCI] Cek status pengerjaan siswa di tabel UjianSiswa
    let ujianSiswa = await prisma.ujianSiswa.findFirst({
      where: {
        siswaId: siswaData.id,
        sesiId: sesi.id
      }
    });

    if (ujianSiswa) {
      // Syarat 1: Jika sudah selesai, tolak keras
      if (ujianSiswa.status === "SELESAI") {
        return Response.json({ message: "Anda sudah menyelesaikan ujian ini dan tidak bisa mengulang." }, { status: 403 });
      }
      // Syarat 2: Jika masih "SEDANG_MENGERJAKAN" (karena close tab/error), biarkan lewat
    } else {
      // Jika belum pernah masuk sama sekali, buatkan data baru dengan status mulai
      ujianSiswa = await prisma.ujianSiswa.create({
        data: {
          siswaId: siswaData.id,
          sesiId: sesi.id,
          status: "SEDANG_MENGERJAKAN",
          mulai: new Date()
        }
      });
    }

    return Response.json({
      message: "Berhasil masuk ke ujian",
      sesi: {
        id: sesi.id,
        mapel: sesi.mapel.namaMapel,
        slug: sesi.mapel.namaMapel.toString().trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-"),
        ujianSiswaId: ujianSiswa.id
      },
    });

  } catch (error) {
    console.error("Error join ujian:", error);
    return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}