import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return Response.json({ message: "Token tidak valid" }, { status: 401 });
        }
        
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        if (decoded.role !== "SISWA") {
            return Response.json({ message: "Akses ditolak" }, { status: 403 });
        }

        const siswaData = await prisma.siswa.findUnique({
            where: { userId: decoded.id }
        });

        if (!siswaData) return Response.json({ message: "Data Siswa tidak ditemukan" }, { status: 404 });

        const body = await req.json();
        const { sesiId, jawabanSiswa, raguSiswa } = body;

        if (!sesiId || !jawabanSiswa) return Response.json({ message: "Data tidak lengkap" }, { status: 400 });

        // 1. Cari data pengerjaan siswa di tabel UjianSiswa
        let ujianSiswaAktif = await prisma.ujianSiswa.findFirst({
            where: { siswaId: siswaData.id, sesiId: parseInt(sesiId) }
        });

        // 2. Jika sudah Selesai, langsung tolak dari backend
        if (ujianSiswaAktif && ujianSiswaAktif.status === "SELESAI") {
            return Response.json({ message: "Ujian sudah disubmit sebelumnya" }, { status: 403 });
        }

        // 3. Jika data UjianSiswa belum ada (karena bypass/error), buatkan paksa agar data bisa dihubungkan
        if (!ujianSiswaAktif) {
            ujianSiswaAktif = await prisma.ujianSiswa.create({
                data: {
                    siswaId: siswaData.id,
                    sesiId: parseInt(sesiId),
                    status: "SEDANG_MENGERJAKAN",
                    mulai: new Date()
                }
            });
        }

        const sesi = await prisma.sesiUjian.findUnique({
            where: { id: parseInt(sesiId) },
            include: { mapel: { include: { soal: true } } }
        });

        if (!sesi) return Response.json({ message: "Sesi ujian tidak ditemukan" }, { status: 404 });

        const daftarSoal = sesi.mapel.soal;
        let benar = 0; let salah = 0; let kosong = 0;
        const dataJawabanDetail = [];

        daftarSoal.forEach((soal) => {
            const jawaban = jawabanSiswa[soal.id];
            const isRagu = raguSiswa ? !!raguSiswa[soal.id] : false;

            if (!jawaban) kosong += 1;
            else if (jawaban === soal.jawabanBenar) benar += 1;
            else salah += 1;

            dataJawabanDetail.push({
                ujianSiswaId: ujianSiswaAktif.id,
                soalId: soal.id,
                jawaban: jawaban || null,
                raguRagu: isRagu
            });
        });

        const totalSoal = daftarSoal.length;
        const nilaiAkhir = totalSoal > 0 ? (benar / totalSoal) * 100 : 0;

        // 4. Proses Transaksi: Jika satu gagal, semua dibatalkan. Menjamin data sinkron.
        await prisma.$transaction([
            prisma.nilai.create({
                data: {
                    siswaId: siswaData.id,
                    sesiId: parseInt(sesiId),
                    benar, salah, kosong,
                    nilai: parseFloat(nilaiAkhir.toFixed(2)),
                }
            }),
            prisma.jawaban.createMany({
                data: dataJawabanDetail
            }),
            // Kunci akun ujian siswa dengan status SELESAI
            prisma.ujianSiswa.update({
                where: { id: ujianSiswaAktif.id },
                data: {
                    status: "SELESAI",
                    selesai: new Date()
                }
            })
        ]);

        return Response.json({
            message: "Ujian berhasil diselesaikan",
            hasil: { benar, salah, kosong, nilaiAkhir }
        });

    } catch (error) {
        console.error("Error submit ujian:", error);
        return Response.json({ message: "Terjadi kesalahan server saat menyimpan jawaban" }, { status: 500 });
    }
}