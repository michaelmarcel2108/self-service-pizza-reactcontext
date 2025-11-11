import toast from "react-hot-toast";

/**
 * Menampilkan konfirmasi sebelum menghapus data
 * Jika pengguna setuju, maka jalankan callback onConfirm()
 */
export const confirmDeleteToast = (onConfirm) => {
  toast((t) => (
    <span>
      Yakin ingin menghapus data ini?{" "}
      <button
        className="bg-red-500 text-white px-2 py-1 rounded ml-2"
        onClick={() => {
          toast.dismiss(t.id);
          onConfirm();
        }}
      >
        Ya
      </button>
      <button
        className="bg-gray-300 px-2 py-1 rounded ml-2"
        onClick={() => toast.dismiss(t.id)}
      >
        Batal
      </button>
    </span>
  ), {
    duration: 5000,
  });
};
