import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
  try {
    // 1. Ambil header Authorization dari request yang dikirim frontend
    const authHeader = req.headers.get("authorization");

    // Validasi apakah header token ada dan menggunakan format Bearer yang benar
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return Response.json(
        { message: "Token autentikasi tidak ditemukan. Silakan masuk kembali." },
        { status: 401 },
      );
    }

    // Potong string "Bearer " (7 karakter) untuk mendapatkan token JWT murni
    const token = authHeader.substring(7);
    
    // 2. Verifikasi keaslian dan masa berlaku Token JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

    // Validasi hak akses: Pastikan role pengguna yang login adalah benar SISWA
    if (decoded.role !== "SISWA") {
      return Response.json(
        { message: "Akses ditolak: Akun Anda tidak memiliki otoritas sebagai siswa." }, 
        { status: 403 }
      );
    }

    // 3. Cari data ID Siswa di tabel Siswa berdasarkan userId yang tertanam di token JWT
    const siswa = await prisma.siswa.findUnique({
      where: { userId: decoded.id },
    });

    // Jika user id valid tapi profil siswa tidak ada di tabel siswa
    if (!siswa) {
      return Response.json(
        { message: "Data profil akademik siswa tidak ditemukan di sistem database." },
        { status: 404 },
      );
    }

    // 4. Tarik semua riwayat nilai dari tabel Nilai yang dimiliki oleh siswa tersebut
    // Menggunakan teknik Nested Include: Nilai -> SesiUjian (sesi) -> Mapel (mapel)
    const grades = await prisma.nilai.findMany({
      where: { 
        siswaId: siswa.id 
      },
      include: {
        sesi: {
          include: {
            mapel: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc", // Urutkan dari ujian yang paling terbaru dilakukan
      },
    });

    // 5. Mapping data secara aman dan menyeluruh untuk dikonsumsi komponen tabel frontend
    const formattedGrades = grades.map((item) => {
      // Menggunakan fallback nilai jika kolom bernilai null/undefined di database
      const nilaiAkhir = item.nilai ?? 0;
      const jawabanBenar = item.benar ?? 0;
      const jawabanSalah = item.salah ?? 0;
      
      // Mengambil nama mapel lewat rantai relasi objek dengan aman (mencegah error properti null)
      const namaMataPelajaran = item.sesi?.mapel?.namaMapel || "Mata Pelajaran Tidak Diketahui";

      return {
        id: item.id,
        mapel: namaMataPelajaran,
        benar: jawabanBenar,
        salah: jawabanSalah,
        nilai: nilaiAkhir,
        // Standar penentuan status kelulusan berdasarkan nilai KKM (Contoh KKM: 75)
        status: nilaiAkhir >= 75 ? "LULUS" : "REMEDIAL",
        tanggal: item.createdAt,
      };
    });

    // Kembalikan response sukses beserta data array nilai hasil mapping
    return Response.json({
      message: "Data seluruh nilai siswa berhasil dimuat",
      grades: formattedGrades,
    });

  } catch (error) {
    console.error("Error fetching siswa nilai:", error);
    
    // Logika tambahan: Deteksi spesifik jika error disebabkan token JWT rusak/habis masa aktifnya
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return Response.json(
        { message: "Sesi login Anda telah berakhir atau tidak sah. Silakan keluar dan masuk kembali." },
        { status: 401 }
      );
    }

    // Response jika terjadi kendala internal server database Prisma
    return Response.json(
      { message: "Terjadi kesalahan internal pada server saat memproses data nilai" },
      { status: 500 },
    );
  }
}