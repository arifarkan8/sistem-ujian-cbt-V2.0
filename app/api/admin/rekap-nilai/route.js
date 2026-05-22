import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req) {
    try {
        const authHeader = req.headers.get("authorization");
        if (!authHeader) return Response.json({ message: "Unauthorized" }, { status: 401 });
        jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "secret_dev");

        const sesi = await prisma.sesiUjian.findMany({
            include: {
                mapel: true,
                kelas: { include: { siswa: true } },
                nilai: true 
            },
            orderBy: { tanggalUjian: 'desc' }
        });

        const formattedData = sesi.map(s => {
            const totalPesertaAsli = s.nilai?.length || 0;
            const totalPesertaSeharusnya = s.kelas?.siswa?.length || 0;
            
            // Fleksibel menangkap 'nilaiAkhir' atau 'nilai'
            const rataRata = totalPesertaAsli > 0 
                ? s.nilai.reduce((acc, curr) => acc + (curr.nilaiAkhir ?? curr.nilai ?? 0), 0) / totalPesertaAsli 
                : 0;

            return {
                id: s.id,
                nama: s.namaUjian,
                kelas: s.kelas?.namaKelas || "-",
                mapel: s.mapel?.namaMapel || "-",
                peserta: `${totalPesertaAsli}/${totalPesertaSeharusnya}`,
                rataRata: parseFloat(rataRata.toFixed(1))
            };
        });

        return Response.json({ success: true, data: formattedData });
    } catch (error) {
        console.error("Error Rekap Nilai:", error);
        return Response.json({ message: "Gagal memuat rekap" }, { status: 500 });
    }
}