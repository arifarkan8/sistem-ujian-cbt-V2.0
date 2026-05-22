import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    // --- 1. CEK ISI TOKEN ---
    console.log("====== DEBUG API LAPORAN ======");
    console.log("1. Isi Decoded Token:", decoded);

    // Coba tangkap userId-nya
    let userId = decoded.id || decoded.userId;
    const numericUserId = parseInt(userId, 10);

    // --- 2. CEK USER ID ---
    console.log("2. Extracted userId:", userId, "| Tipe Data:", typeof userId);

    // OPTIONAL: Jika schema Prisma Anda untuk userId menggunakan Int, aktifkan baris di bawah ini:
    // userId = parseInt(userId);

    const guru = await prisma.guru.findFirst({
    where: {
        user: { id: userId }
    }
});

    // --- 3. CEK HASIL DATABASE ---
    console.log("3. Hasil pencarian tabel Guru:", guru);
    console.log("===============================");

    if (!guru) {
      return Response.json({ message: "Akses ditolak: Anda bukan Guru." }, { status: 403 });
    }

    // Ambil sesi ujian lengkap dengan data siswa kelas dan nilai hasil ujian siswa
    const sesi = await prisma.sesiUjian.findMany({
      where: {
        mapel: { guruId: guru.id }
      },
      include: {
        mapel: true,
        kelas: {
          include: { siswa: true }
        },
        nilai: {
          include: { siswa: true } // Mengambil data profil siswa penempuh ujian
        }
      },
      orderBy: { tanggalUjian: 'desc' }
    });

    const formattedData = sesi.map(s => {
      const totalPesertaAsli = s.nilai?.length || 0;
      const totalPesertaSeharusnya = s.kelas?.siswa?.length || 0;

      const rataRata = totalPesertaAsli > 0
        ? s.nilai.reduce((acc, curr) => acc + (curr.nilaiAkhir ?? curr.nilai ?? 0), 0) / totalPesertaAsli
        : 0;

      // Memetakan list semua siswa di kelas tersebut beserta nilainya
      const listSiswa = s.kelas?.siswa?.map(siswa => {
        const nilaiSiswa = s.nilai?.find(n => n.siswaId === siswa.id);
        const skor = nilaiSiswa?.nilaiAkhir ?? nilaiSiswa?.nilai ?? 0;
        return {
          id: siswa.id,
          nis: siswa.nis || "-",
          nama: siswa.nama || "-",
          benar: nilaiSiswa?.benar ?? 0,
          salah: nilaiSiswa?.salah ?? 0,
          nilai: skor,
          status: skor >= 75 ? "LULUS" : "TIDAK LULUS"
        };
      }) || [];

      return {
        id: s.id,
        nama: s.namaUjian,
        kelas: s.kelas?.namaKelas || "-",
        mapel: s.mapel?.namaMapel || "-",
        peserta: `${totalPesertaAsli}/${totalPesertaSeharusnya}`,
        rataRata: parseFloat(rataRata.toFixed(1)),
        listSiswa: listSiswa
      };
    });

    return Response.json({ success: true, data: formattedData });
  } catch (error) {
    console.error("Error Rekap Nilai Guru:", error);
    return Response.json({ message: "Gagal memuat rekap" }, { status: 500 });
  }
}