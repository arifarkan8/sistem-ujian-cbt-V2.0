import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    // 1. Cek Token dan Identifikasi Guru
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }
    
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    // Cari data guru berdasarkan ID dari token JWT
    // Catatan: Jika di database userId tipenya Integer, gunakan parseInt(decoded.id)
    const guru = await prisma.guru.findUnique({ 
      where: { userId: decoded.id } 
    });
    
    if (!guru) {
      return Response.json({ message: "Akses ditolak" }, { status: 403 });
    }

    // Ambil parameter pencarian (search) dari URL
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    // 2. Fetch soal HANYA untuk Mapel yang diajarkan Guru ini
    const soals = await prisma.soal.findMany({
      include: {
        mapel: true,
      },
      where: {
        AND: [
          // Kunci data hanya untuk guru yang sedang login
          { mapel: { guruId: guru.id } }, 
          {
            OR: [
              // PERBAIKAN NOMOR 3: Tambahkan mode: "insensitive" agar pencarian mengabaikan huruf besar/kecil
              { 
                mapel: { 
                  namaMapel: { 
                    contains: search, 
                    mode: "insensitive" 
                  } 
                } 
              },
              { 
                pertanyaan: { 
                  contains: search, 
                  mode: "insensitive" 
                } 
              },
            ],
          }
        ]
      },
      orderBy: { id: "desc" },
    });

    // 3. Kelompokkan soal berdasarkan Mata Pelajaran (menghitung total soal per mapel)
    const formattedSoals = soals.reduce((acc, soal) => {
      const existingMapel = acc.find((item) => item.mapelId === soal.mapelId);

      if (existingMapel) {
        existingMapel.totalSoal += 1;
      } else {
        acc.push({
          id: soal.mapelId,
          mapelId: soal.mapelId,
          mapel: soal.mapel.namaMapel,
          totalSoal: 1,
          tanggal: soal.createdAt || new Date().toISOString().split("T")[0],
          status: "Aktif",
        });
      }

      return acc;
    }, []);

    // 4. Kembalikan response sukses ke frontend
    return Response.json({
      message: "Soal retrieved successfully",
      data: formattedSoals,
    });
    
  } catch (error) {
    console.error("Error fetching soal:", error);
    return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
  }
}