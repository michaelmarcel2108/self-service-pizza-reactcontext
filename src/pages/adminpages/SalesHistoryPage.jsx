import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import apiClient from "../../utils/apiClient";
import { Link } from 'react-router-dom'; // Tambahkan Link jika perlu navigasi

// Fungsi API untuk mengambil riwayat penjualan
const fetchSalesHistory = async (page = 1) => {
    // Endpoint: /api/admin/report/sales?page=X
    const res = await apiClient.get(`/admin/reports/sales?page=${page}`);
    // Asumsi ReportController mengembalikan data paginasi Laravel (meta, links, data)
    return res.data.data; 
};

export default function SalesHistoryPage() {
    const [currentPage, setCurrentPage] = useState(1);
    
    // Menggunakan useQuery untuk pagination
    const { data, isLoading, isError } = useQuery({
        queryKey: ['salesHistory', currentPage],
        queryFn: () => fetchSalesHistory(currentPage),
        keepPreviousData: true, // Untuk UX yang lebih baik saat berpindah halaman
    });

    // Struktur data paginasi Laravel
    const sales = data?.data || [];
    const totalPages = data?.last_page || 1;
    const totalItems = data?.total || 0;
    const fromItem = data?.from || 0;
    const toItem = data?.to || 0;

    if (isLoading) return <p className="p-4 text-blue-600">🔄 Memuat riwayat penjualan...</p>;
    if (isError) return <p className="p-4 text-red-600">❌ Gagal memuat riwayat penjualan. Cek server dan token.</p>;

    return (
        <div className="p-4 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-6">Riwayat Penjualan & Detail Transaksi 📈</h1>
            
            {/* Tampilan Tabel */}
            {sales.length === 0 ? (
                <p className="p-4 text-center text-gray-500">Belum ada riwayat penjualan yang tercatat.</p>
            ) : (
                <>
                    <table className="table-auto w-full border text-sm">
                        <thead>
                            <tr className="bg-gray-200 text-left">
                                <th className="p-2 border">ID Transaksi</th>
                                <th className="p-2 border">Pelanggan</th>
                                <th className="p-2 border">Detail Item</th>
                                <th className="p-2 border">Total Akhir</th>
                                <th className="p-2 border">Tgl. Pesan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sales.map((t) => (
                                <tr key={t.id} className="hover:bg-gray-50 border-b">
                                    <td className="p-2 border font-semibold">{t.id}</td>
                                    <td className="p-2 border">
                                        {t.customer_name} <br/>
                                        <small className="text-gray-500">{t.customer_phone}</small>
                                    </td>
                                    <td className="p-2 border">
                                        {t.detail_transactions?.map(detail => (
                                            <div key={detail.id} className="text-xs border-b last:border-b-0 py-1">
                                                <span className="font-medium">{detail.product?.name || 'Produk Dihapus'}</span> 
                                                <span className="text-gray-600"> x{detail.quantity}</span><br/>
                                                {detail.topping_details?.length > 0 && (
                                                    <span className="text-green-600">+ {detail.topping_details.join(', ')}</span>
                                                )}
                                            </div>
                                        ))}
                                    </td>
                                    <td className="p-2 border font-bold whitespace-nowrap">
                                        Rp {t.total_amount?.toLocaleString("id-ID")} ({t.payment_method})
                                    </td>
                                    <td className="p-2 border text-xs">
                                        {new Date(t.created_at).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Kontrol Pagination */}
                    <div className="mt-4 flex justify-between items-center">
                        <span className="text-sm text-gray-600">
                            Menampilkan {fromItem} - {toItem} dari {totalItems} transaksi.
                        </span>
                        <div className="flex space-x-2">
                            <button 
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                            >
                                &lt; Sebelumnya
                            </button>
                            <span className="px-3 py-1 border rounded bg-blue-600 text-white font-semibold">
                                {currentPage} / {totalPages}
                            </span>
                            <button 
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                            >
                                Berikutnya &gt;
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}