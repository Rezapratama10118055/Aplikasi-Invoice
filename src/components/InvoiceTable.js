import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Spinner, Alert } from "react-bootstrap";

// --- Helper Functions ---
// Fungsi untuk memformat angka menjadi mata uang Rupiah
const formatCurrency = (amount) => {
    const numberAmount = Number(amount);
    if (isNaN(numberAmount)) return 'N/A';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0, // Umumnya Rupiah ditampilkan tanpa desimal
    }).format(numberAmount);
};

// Fungsi untuk memformat string tanggal
const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    } catch {
        return dateString;
    }
};
// ------------------------

function InvoiceTable({ refresh }) {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        axios
            .get("http://localhost:5000/api/invoices") // Ganti URL API Anda jika berbeda
            .then((res) => {
                // Log data yang diterima untuk debugging
                console.log("Invoices fetched:", res.data); 
                setInvoices(res.data);
                setError("");
            })
            .catch((err) => {
                console.error("Failed to fetch invoices", err);
                setError("Gagal memuat data faktur. Pastikan API server berjalan.");
            })
            .finally(() => setLoading(false));
    }, [refresh]); // Dipicu ulang ketika prop 'refresh' berubah


    // --- Render Kondisional: Loading, Error, Data Kosong ---

    if (loading)
        return (
            <div className="text-center my-5 p-4 bg-light rounded">
                <Spinner animation="border" variant="primary" role="status" className="mb-2" />
                <p className="text-primary fw-bold">Memuat daftar faktur...</p>
            </div>
        );

    if (error) return <Alert variant="danger" className="my-4">{error}</Alert>;

    if (invoices.length === 0)
        return <Alert variant="info" className="my-4">Tidak ada data faktur yang tersedia saat ini.</Alert>;

    // --- Render Tabel Utama ---
    return (
        <div className="my-4 card shadow-sm">
            <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Daftar Faktur Penjualan</h5>
            </div>
            <div className="card-body p-0">
                <Table striped hover responsive className="mb-0">
                    <thead className="table-dark">
                        <tr>
                            <th className="text-center">No</th>
                            <th>No. Faktur</th>
                            <th>Pelanggan</th> 
                            <th>Tanggal</th>
                            <th className="text-end">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((inv, i) => (
                            <tr key={inv.id}>
                                <td className="text-center">{i + 1}</td>
                                <td className="fw-bold">{inv.invoice_number}</td>
                                <td>
                                    {/* Menampilkan nama pelanggan (asumsi API me-join data customer) */}
                                    {inv.customer?.name || `ID: ${inv.customer_id}`}
                                </td>
                                <td>{formatDate(inv.date)}</td>
                                <td className="text-end fw-bold">{formatCurrency(inv.total)}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>
        </div>
    );
}

export default InvoiceTable;