import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
    
    const tokenAuth = authHeader.split(" ")[1];
    jwt.verify(tokenAuth, process.env.JWT_SECRET || "secret_dev");

    const { mapelId, token, status, durationMinutes = 60 } = await req.json();

    if (!mapelId || !token) {
      return Response.json({ message: "mapelId dan token diperlukan" }, { status: 400 });
    }

    const parsedMapelId = parseInt(String(mapelId).replace(/\D/g, '')) || 1;
    
    const now = new Date();
    const waktuSelesai = new Date(now.getTime() + durationMinutes * 60000);
    
    const formatJam = (date) => {
        const jam = String(date.getHours()).padStart(2, '0');
        const menit = String(date.getMinutes()).padStart(2, '0');
        return `${jam}:${menit}`;
    };

    const statusDatabase = status === "TERBUKA" ? "Berjalan" : "Selesai";

    const existingSesi = await prisma.sesiUjian.findFirst({
      where: { mapelId: parsedMapelId },
      orderBy: { id: 'desc' }
    });

    if (!existingSesi) {
      return Response.json(
        { message: "Jadwal belum dibuat oleh Admin. Hubungi Admin untuk membuat jadwal di menu Manajemen Ujian terlebih dahulu." },
        { status: 404 }
      );
    }

    const sesi = await prisma.sesiUjian.update({
      where: { id: existingSesi.id }, 
      data: {
        status: statusDatabase, 
        token: token,
        waktuMulai: formatJam(now), 
        waktuSelesai: formatJam(waktuSelesai)
      }
    });

    return Response.json({
      message: "Konfigurasi sesi berhasil disimpan",
      token: sesi.token,
      status: status, 
    });
  } catch (error) {
    console.error("Error creating/updating token:", error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return Response.json({ message: "Sesi login tidak valid atau kedaluwarsa" }, { status: 401 });
    }
    return Response.json(
      { message: "Terjadi kesalahan saat menyimpan sesi", error: String(error) },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

    const tokenAuth = authHeader.split(" ")[1];
    const decoded = jwt.verify(tokenAuth, process.env.JWT_SECRET || "secret_dev");

    const guru = await prisma.guru.findUnique({
      where: { userId: decoded.id }
    });

    if (!guru) return Response.json({ message: "Akses ditolak" }, { status: 403 });

    const daftarMapel = await prisma.mapel.findMany({
      where: { guruId: guru.id },
      orderBy: { id: "desc" },
    });

    const mapelIds = daftarMapel.map(m => m.id);

    // KUNCI PERBAIKAN: Menambahkan include: { kelas: true } agar data kelas ikut terbawa
    const aktiveSesi = await prisma.sesiUjian.findFirst({
      where: { mapelId: { in: mapelIds } },
      include: { kelas: true }, 
      orderBy: { id: "desc" },
    });

    let savedDuration = 60;
    
    if (aktiveSesi && aktiveSesi.waktuSelesai && aktiveSesi.waktuMulai) {
      const [jamMulai, menitMulai] = aktiveSesi.waktuMulai.split(':').map(Number);
      const [jamSelesai, menitSelesai] = aktiveSesi.waktuSelesai.split(':').map(Number);
      
      if (!isNaN(jamMulai) && !isNaN(jamSelesai)) {
        const totalMenitMulai = jamMulai * 60 + menitMulai;
        const totalMenitSelesai = jamSelesai * 60 + menitSelesai;
        savedDuration = totalMenitSelesai - totalMenitMulai;
        if (savedDuration < 0) savedDuration += 24 * 60; 
      }
    }

    let statusGuru = "TERTUTUP";
    if (aktiveSesi) {
        statusGuru = aktiveSesi.status === "Berjalan" ? "TERBUKA" : "TERTUTUP";
    }

    return Response.json({
      daftarMapel: daftarMapel,
      sesiAktif: aktiveSesi ? {
        mapelId: aktiveSesi.mapelId,
        token: aktiveSesi.token,
        status: statusGuru,
        durationMinutes: savedDuration,
        // KUNCI PERBAIKAN: Mengirim string nama kelas ke Frontend
        kelas: aktiveSesi.kelas?.namaKelas || "Kelas Umum"
      } : null
    });
  } catch (error) {
    console.error("Error getting data:", error);
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return Response.json({ message: "Sesi login tidak valid" }, { status: 401 });
    }
    return Response.json({ message: "Gagal mengambil data", error: error.message }, { status: 500 });
  }
}