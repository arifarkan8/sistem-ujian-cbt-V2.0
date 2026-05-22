import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    // 1. Verifikasi Keamanan
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
    const tokenAuth = authHeader.split(" ")[1];
    
    let decoded;
    try {
        decoded = jwt.verify(tokenAuth, process.env.JWT_SECRET || "secret_dev");
    } catch (err) {
        return Response.json({ message: "Token tidak valid atau kedaluwarsa" }, { status: 401 });
    }

   // --- TAMBAHKAN 3 BARIS INI UNTUK DEBUGGING ---
    console.log("1. Isi Decoded Token:", decoded); 
    const userId = parseInt(decoded.id);
    console.log("2. Hasil parsing userId:", userId);

    // Cari Data Guru
    const guru = await prisma.guru.findUnique({ where: { userId: userId } });
    console.log("3. Hasil Query Guru:", guru);
    
    // Jika token yang masuk adalah token Siswa/Admin, tolak dengan sopan
    if (!guru) {
        return Response.json({ message: "Akses ditolak. Sesi Anda bukan sebagai Guru." }, { status: 403 });
    }

    // 2. Persiapan Waktu untuk Pencarian Database
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    const todayStr = now.toISOString().split('T')[0]; 

    // 3. Ambil Semua Data Secara Paralel (Lebih Cepat)
    const [totalSiswa, totalBankSoal, activeUjian, selesaiToday, sessions, recentLogs] =
      await Promise.all([
        prisma.siswa.count(), 
        prisma.mapel.count({ where: { guruId: guru.id } }), 
        prisma.sesiUjian.count({
          where: {
            status: "Berjalan",
            mapel: { guruId: guru.id } 
          }
        }),
        prisma.nilai.count({
          where: { createdAt: { gte: todayStart } },
        }),
        prisma.sesiUjian.findMany({
          where: {
            mapel: { guruId: guru.id },
            tanggalUjian: { startsWith: todayStr } 
          },
          include: { mapel: true },
          orderBy: { waktuMulai: "asc" },
          take: 5,
        }),
        prisma.aktivitasLog.findMany({
          take: 5,
          orderBy: { waktu: "desc" }
        })
      ]);

    const formatTime = (date) => new Date(date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    return Response.json({
      totalSiswa,
      totalBankSoal,
      activeUjian,
      selesaiToday,
      sessions: sessions.map((session) => ({
        id: session.id,
        mapel: session.mapel?.namaMapel || "Mapel Tidak Diketahui",
        token: session.token,
        waktu: `${session.waktuMulai} - ${session.waktuSelesai}`,
        status: session.status,
      })),
      logs: recentLogs.map((log) => ({
        id: log.id,
        siswa: "Sistem", 
        pesan: log.pesan, 
        waktu: formatTime(log.createdAt)
      }))
    });
  } catch (error) {
    console.error("Error fetching guru dashboard:", error);
    return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}