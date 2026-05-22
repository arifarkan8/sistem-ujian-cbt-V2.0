import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

function slugify(value) {
  return value.toString().trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-");
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const sesiId = searchParams.get("sesiId");

    // Lapis Keamanan: Tolak pengambilan soal jika user belum login
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json({ message: "Akses ditolak. Silahkan login kembali." }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");
    
    const siswaData = await prisma.siswa.findUnique({
      where: { userId: decoded.id }
    });

    if (!slug || !sesiId || !siswaData) {
      return Response.json({ message: "Parameter tidak lengkap atau akses ditolak" }, { status: 400 });
    }

    // Lapis Keamanan Utama: Jangan berikan soal jika siswa sudah "SELESAI"
    const statusUjian = await prisma.ujianSiswa.findFirst({
      where: { siswaId: siswaData.id, sesiId: Number(sesiId) }
    });

    if (statusUjian && statusUjian.status === "SELESAI") {
       return Response.json({ message: "Akses diblokir. Anda sudah menyelesaikan ujian ini." }, { status: 403 });
    }

    const sesi = await prisma.sesiUjian.findUnique({
      where: { id: Number(sesiId) },
      include: {
        mapel: {
          include: { soal: true, guru: true },
        },
      },
    });

    if (!sesi) {
      return Response.json({ message: "Sesi ujian tidak ditemukan" }, { status: 404 });
    }

    if (slugify(sesi.mapel.namaMapel) !== slug) {
      return Response.json({ message: "Mapel tidak sesuai dengan sesi ini" }, { status: 404 });
    }

    // Format Data Final yang dikirimkan ke Frontend
    return Response.json({
      id: sesi.mapel.id,
      namaMapel: sesi.mapel.namaMapel,
      guru: sesi.mapel.guru?.nama || "Belum ditugaskan",
      durasi: sesi.mapel.durasi || 120, 
      waktuMulai: statusUjian?.mulai || new Date(), // Kirim kapan siswa mulai untuk patokan timer
      questions: sesi.mapel.soal.map((soal) => ({
        id: soal.id,
        pertanyaan: soal.pertanyaan,
        opsiA: soal.opsiA,
        opsiB: soal.opsiB,
        opsiC: soal.opsiC,
        opsiD: soal.opsiD,
        opsiE: soal.opsiE || null,
      })),
    });

  } catch (error) {
    console.error("💥 [BACKEND] CRITICAL ERROR:", error);
    return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}