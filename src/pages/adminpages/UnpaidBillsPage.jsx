import React from 'react';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../../utils/apiClient";
import toast, { Toaster } from 'react-hot-toast';

// --- Fungsi Utilitas CalculateRemainingDays (DISALIN DI SINI) ---
const calculateRemainingDays = (billingDate) => {
    const today = new Date();
    // Set waktu ke tengah malam (00:00:00) agar perhitungan hari akurat
    today.setHours(0, 0, 0, 0); 
    billingDate.setHours(0, 0, 0, 0);
    
    // Hitung perbedaan waktu dalam milidetik
    const timeDifference = billingDate.getTime() - today.getTime();
    
    // Konversi milidetik ke hari (1000ms * 60s * 60min * 24h)
    const dayDifference = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
    
    return dayDifference > 0 ? dayDifference : 0;
};
// --- End Fungsi Utilitas ---

// Endpoint API
const BILLING_UNPAID_URL = '/admin/billing/unpaid';
const BILLING_PAID_URL = '/admin/billing/paid/';

// Custom hook untuk mengambil data tagihan belum dibayar
const useUnpaidBills = () => {
    return useQuery({
        queryKey: ['unpaidBills'],
        queryFn: async () => {
            const res = await apiClient.get(BILLING_UNPAID_URL);
            return res.data.data;
        },
        staleTime: 5 * 60 * 1000,
    });
};

export default function UnpaidBillsPage() {
    const queryClient = useQueryClient();
    const { data: bills, isLoading, isError } = useUnpaidBills();

    // Mutasi untuk menandai tagihan sebagai lunas
    const markAsPaidMutation = useMutation({
        mutationFn: async (id) => await apiClient.post(`${BILLING_PAID_URL}${id}`),
        onSuccess: () => {
            toast.success("Tagihan berhasil ditandai LUNAS!");
            queryClient.invalidateQueries({ queryKey: ['unpaidBills'] });
        },
        onError: (error) => {
            toast.error(`Gagal: ${error.response?.data?.message || 'Server error'}`);
        }
    });

    if (isLoading) return <p className="p-4 text-blue-600">🔄 Memuat daftar tagihan...</p>;
    if (isError) return <p className="p-4 text-red-600">❌ Gagal memuat tagihan. Cek server dan token.</p>;

    return (
        <div className="p-4 bg-white rounded shadow">
            <Toaster position="top-right" />
            <h1 className="text-2xl font-bold mb-6">Tagihan Pay-Later Belum Dibayar</h1>

            {bills.length === 0 ? (
                <p className="p-4 text-center text-gray-500">🎉 Tidak ada tagihan yang tertunggak saat ini.</p>
            ) : (
                <table className="table-auto w-full border">
                    <thead>
                        <tr className="bg-yellow-100 text-left text-sm">
                            <th className="p-2 border">#</th>
                            <th className="p-2 border">Pelanggan</th>
                            <th className="p-2 border">Total Tagihan</th>
                            <th className="p-2 border">Jatuh Tempo</th>
                            <th className="p-2 border">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bills.map((bill, index) => {
                            const transaction = bill.transaction;
                            // ✅ MENGGUNAKAN FUNGSI LOKAL
                            const remainingDays = 
                                calculateRemainingDays(new Date(bill.due_date)); 

                            return (
                                <tr key={bill.id} className="hover:bg-gray-50">
                                    <td className="p-2 border text-center">{index + 1}</td>
                                    <td className="p-2 border">
                                        {transaction?.customer_name || 'N/A'} <br/>
                                        <small className="text-gray-500">{transaction?.customer_phone}</small>
                                    </td>
                                    <td className="p-2 border font-semibold text-red-600">
                                        Rp {transaction?.total_amount?.toLocaleString("id-ID") || '0'}
                                    </td>
                                    <td className="p-2 border">
                                        {new Date(bill.due_date).toLocaleDateString()} <br/>
                                        <span className={remainingDays <= 0 ? 'text-red-700 font-bold' : 'text-green-600'}>
                                            ({remainingDays <= 0 ? 'TERLAMBAT' : `${remainingDays} hari lagi`})
                                        </span>
                                    </td>
                                    <td className="p-2 border">
                                        <button
                                            onClick={() => markAsPaidMutation.mutate(bill.id)}
                                            disabled={markAsPaidMutation.isLoading}
                                            className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:opacity-50"
                                        >
                                            {markAsPaidMutation.isLoading ? 'Memproses...' : 'Tandai Lunas'}
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            )}
        </div>
    );
}