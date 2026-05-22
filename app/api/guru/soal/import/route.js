import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    // 1. Identifikasi Guru yang sedang login
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    // Cari ID Guru berdasarkan userId di token
    const guru = await prisma.guru.findUnique({ where: { userId: decoded.id } });
    if (!guru) return Response.json({ message: "Akses ditolak. Anda bukan guru." }, { status: 403 });

    const { kodeUjian, soalData } = await req.json();

    if (!kodeUjian || !soalData || soalData.length === 0) {
      return Response.json({ message: "Kode ujian dan data soal diperlukan" }, { status: 400 });
    }

    // 2. Cari Mapel tanpa peduli huruf besar/kecil
    const allMapels = await prisma.mapel.findMany();
    let mapel = allMapels.find(m => m.namaMapel.toLowerCase() === kodeUjian.toLowerCase());

    if (!mapel) {
      // Jika mapel benar-benar belum ada, buat baru dan TEMPELKAN ke guru ini
      mapel = await prisma.mapel.create({
        data: { 
            namaMapel: kodeUjian,
            guruId: guru.id // <-- PERBAIKAN: Pastikan tidak null lagi
        },
      });
    } else if (!mapel.guruId) {
      // Jika mapel sudah terlanjur ada tapi guruId-nya kosong (null), hubungkan sekarang
      mapel = await prisma.mapel.update({
        where: { id: mapel.id },
        data: { guruId: guru.id }
      });
    }

    // 3. Batch create soal
    const createdSoals = await Promise.all(
      soalData.map((soal) =>
        prisma.soal.create({
          data: {
            mapelId: mapel.id,
            pertanyaan: soal.pertanyaan,
            opsiA: soal.opsiA,
            opsiB: soal.opsiB,
            opsiC: soal.opsiC,
            opsiD: soal.opsiD,
            jawabanBenar: soal.jawabanBenar,
            bobot: soal.bobot || 1,
          },
        }),
      ),
    );

    return Response.json({
      message: `${createdSoals.length} soal berhasil diimpor`,
      mapel,
      totalSoal: createdSoals.length,
    });
  } catch (error) {
    console.error("Error importing soal:", error);
    return Response.json({ message: "Terjadi kesalahan saat mengimpor soal" }, { status: 500 });
  }
}