// app/api/siswa/dashboard/route.js

import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

function slugify(value) {
  return value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export async function GET(req) {
  try {
    // 1. Verifikasi Siswa & Dapatkan Kelas-nya
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
    
    const tokenAuth = authHeader.split(" ")[1];
    let decoded;
    try {
        decoded = jwt.verify(tokenAuth, process.env.JWT_SECRET || "secret_dev");
    } catch (err) {
        return Response.json({ message: "Sesi tidak valid" }, { status: 401 });
    }

    // Cari data siswa untuk mendapatkan kelasId miliknya
    const siswa = await prisma.siswa.findUnique({
        where: { userId: decoded.id }
    });

    if (!siswa) {
        return Response.json({ message: "Akses ditolak. Bukan akun siswa." }, { status: 403 });
    }

    // 2. Ambil Daftar Mapel & Sesi Ujian (HANYA yang terikat dengan kelas siswa ini)
    const mapelList = await prisma.mapel.findMany({
      where: {
        sesiUjian: {
          some: {
            kelasId: siswa.kelasId // ✨ FILTER UTAMA: Hanya ambil mapel yang punya sesi di kelas siswa ini
          }
        }
      },
      include: {
        guru: true,
        soal: true,
        sesiUjian: {
          where: { kelasId: siswa.kelasId }, 
          orderBy: { id: "desc" },
          take: 1 
        }
      },
      orderBy: {
        namaMapel: "asc",
      },
    });

    return Response.json({
      mapelList: mapelList.map((mapel) => {
        const sesiAktif = mapel.sesiUjian[0];
        let durasiMenit = 60;
        let status = "DITUTUP";

        if (sesiAktif) {
            // Cek status berdasarkan database manajemen ujian
            if (sesiAktif.status === "Berjalan") {
                status = "Tersedia";
            } else if (sesiAktif.status === "Menunggu") {
                status = "MENUNGGU"; // Agar tidak langsung dianggap selesai/ditutup jika belum mulai
            } else {
                status = "SELESAI";
            }

            // Hitung durasi dari string berformat "HH:mm"
            if (sesiAktif.waktuMulai && sesiAktif.waktuSelesai) {
                const [jamMulai, menitMulai] = sesiAktif.waktuMulai.split(':').map(Number);
                const [jamSelesai, menitSelesai] = sesiAktif.waktuSelesai.split(':').map(Number);

                if (!isNaN(jamMulai) && !isNaN(jamSelesai)) {
                    const totalMenitMulai = (jamMulai * 60) + menitMulai;
                    const totalMenitSelesai = (jamSelesai * 60) + menitSelesai;
                    
                    durasiMenit = totalMenitSelesai - totalMenitMulai;
                    if (durasiMenit < 0) durasiMenit += 24 * 60; 
                }
            }
        }

        return {
          id: mapel.id,
          slug: slugify(mapel.namaMapel),
          namaMapel: mapel.namaMapel,
          guru: mapel.guru?.nama || "Belum ditugaskan",
          totalSoal: mapel.soal.length,
          durasi: `${durasiMenit} Menit`,
          status: status, 
        };
      }),
    });
  } catch (error) {
    console.error("Error fetching siswa dashboard:", error);
    return Response.json(
      { message: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}