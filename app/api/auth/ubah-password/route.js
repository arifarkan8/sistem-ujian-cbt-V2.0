// app/api/auth/ubah-password/route.js
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // Sesuaikan dengan library bcrypt yang kamu pakai di fungsi login (bisa "bcrypt" atau "bcryptjs")

export async function POST(req) {
    try {
        // 1. Ambil token
        const authHeader = req.headers.get("authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return Response.json({ message: "Token tidak valid" }, { status: 401 });
        }
        const token = authHeader.substring(7);

        // 2. Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret_dev");

        // 3. Ambil data dari body request
        const body = await req.json();
        const { currentPassword, newPassword } = body;

        if (!currentPassword || !newPassword) {
            return Response.json({ message: "Semua kolom wajib diisi" }, { status: 400 });
        }

        // 4. Cari user di database
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
        });

        if (!user) {
            return Response.json({ message: "Pengguna tidak ditemukan" }, { status: 404 });
        }

        // 5. Cek apakah password lama yang dimasukkan cocok dengan di database
        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

        if (!isPasswordValid) {
            return Response.json({ message: "Kata sandi saat ini salah" }, { status: 400 });
        }

        // 6. Hash password baru
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        // 7. Simpan password baru ke database
        await prisma.user.update({
            where: { id: user.id },
            data: { password: hashedNewPassword },
        });

        return Response.json({ message: "Kata sandi berhasil diperbarui" }, { status: 200 });

    } catch (error) {
        console.error("Error ubah password:", error);
        return Response.json({ message: "Terjadi kesalahan server" }, { status: 500 });
    }
}