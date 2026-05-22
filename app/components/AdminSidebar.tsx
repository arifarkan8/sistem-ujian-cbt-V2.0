"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    Database,
    Key,
    FileSpreadsheet,
    User,
    LogOut,
    ChevronLeft
} from 'lucide-react';

interface AdminSidebarProps {
    isSidebarOpen: boolean;
    setIsSidebarOpen: (isOpen: boolean) => void;
}

export default function AdminSidebar({ isSidebarOpen, setIsSidebarOpen }: AdminSidebarProps) {
    const pathname = usePathname();

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard/admin' },
        { name: 'Data Guru', icon: Users, href: '/dashboard/admin/data-guru' },
        { name: 'Data Siswa', icon: GraduationCap, href: '/dashboard/admin/data-siswa' },
        { name: 'Data Akademik', icon: BookOpen, href: '/dashboard/admin/data-akademik' },
        { name: 'Bank Soal', icon: Database, href: '/dashboard/admin/bank-soal' },
        { name: 'Manajemen Ujian', icon: Key, href: '/dashboard/admin/manajemen-ujian' },
        { name: 'Rekap Laporan Nilai', icon: FileSpreadsheet, href: '/dashboard/admin/rekap-laporan-nilai' },
    ];

    return (
        <aside
            className={`${isSidebarOpen ? 'w-72' : 'w-20'} bg-slate-900 border-r border-slate-800 transition-all duration-300 ease-in-out flex flex-col relative z-20 shrink-0 text-slate-300`}
        >
            <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden md:flex absolute -right-3 top-8 bg-slate-800 border border-slate-700 text-slate-300 rounded-full p-1 hover:bg-slate-700 transition-colors shadow-sm"
            >
                <ChevronLeft size={16} className={`transition-transform duration-300 ${!isSidebarOpen && 'rotate-180'}`} />
            </button>

            {/* Profil Admin Singkat */}
            <div className={`h-20 flex items-center border-b border-slate-800 px-4 ${!isSidebarOpen && 'justify-center px-0'}`}>
                <Link 
                    href="/dashboard/admin/profil" 
                    className={`flex items-center w-full p-2 hover:bg-slate-800 transition-colors rounded-lg cursor-pointer ${!isSidebarOpen && 'justify-center'}`}
                >
                    <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shrink-0 shadow-lg shadow-emerald-600/20">
                        ADM
                    </div>
                    {isSidebarOpen && (
                        <div className="ml-3 overflow-hidden">
                            <h2 className="text-sm font-bold text-white truncate">Administrator</h2>
                            <p className="text-xs text-slate-400 truncate">Sistem EduCBT</p>
                        </div>
                    )}
                </Link>
            </div>

            {/* Menu Navigasi */}
            <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
                {menuItems.map((item) => {
                    const isActive = item.href === '/dashboard/admin' 
                        ? pathname === '/dashboard/admin' 
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                        
                    return (
                        <Link key={item.name} href={item.href}>
                            <div className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${isActive ? 'bg-emerald-600 text-white font-semibold shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'} ${!isSidebarOpen && 'justify-center'}`}>
                                <item.icon size={22} className={isActive ? 'text-white' : ''} />
                                {isSidebarOpen && <span>{item.name}</span>}
                            </div>
                        </Link>
                    );
                })}
            </nav>

            {/* Tombol Logout */}
            <div className="p-4 border-t border-slate-800">
                <Link href="/">
                    <button className={`flex items-center gap-3 w-full px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors font-medium ${!isSidebarOpen && 'justify-center'}`}>
                        <LogOut size={22} />
                        {isSidebarOpen && <span>Keluar Sistem</span>}
                    </button>
                </Link>
            </div>
        </aside>
    );
}
