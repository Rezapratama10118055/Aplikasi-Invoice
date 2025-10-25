import React, { useState, useEffect } from "react";
import axios from "axios";
import { Form, Button, Row, Col, Table, Toast, ToastContainer, Spinner } from "react-bootstrap";

// --- Helper Function ---
const formatCurrency = (amount) => {
    const numberAmount = Number(amount);
    if (isNaN(numberAmount)) return 'N/A';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(numberAmount);
};
// -----------------------

function InvoiceForm({ onAdded }) {
    const [customers, setCustomers] = useState([]);
    const [customerId, setCustomerId] = useState("");
    const [date, setDate] = useState("");
    const [items, setItems] = useState([{ description: "", quantity: 1, price: 0 }]);
    const [toast, setToast] = useState({ show: false, message: "", variant: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Ambil data customer saat komponen dimuat
    useEffect(() => {
        axios.get("http://localhost:5000/api/customers")
            .then(res => setCustomers(res.data))
            .catch(() => setToast({ show: true, message: "Gagal memuat daftar pelanggan", variant: "danger" }));
    }, []);

    // Handlers Item
    const handleAddItem = () => setItems([...items, { description: "", quantity: 1, price: 0 }]);
    const handleRemoveItem = (index) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        } else {
            setToast({ show: true, message: "Minimal harus ada satu item faktur.", variant: "warning" });
        }
    };
    const handleChangeItem = (index, field, value) => {
        const updated = [...items];
        updated[index][field] = field === "description" ? value : parseFloat(value) || 0;
        setItems(updated);
    };

    const total = items.reduce((sum, it) => sum + (it.quantity * it.price), 0);

    // Submit form
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!customerId || !date || items.some(it => !it.description || it.quantity <= 0 || it.price < 0)) {
            return setToast({ show: true, message: "Mohon lengkapi semua field item faktur dengan benar.", variant: "danger" });
        }

        setIsSubmitting(true);
        try {
            await axios.post("http://localhost:5000/api/invoices", { customer_id: customerId, date, items });
            setToast({ show: true, message: "Invoice berhasil dibuat!", variant: "success" });
            setCustomerId("");
            setDate("");
            setItems([{ description: "", quantity: 1, price: 0 }]);
            onAdded?.();
        } catch (err) {
            console.error("Submit Error:", err);
            setToast({ 
                show: true, 
                message: err.response?.data?.message || "Gagal menyimpan invoice. Cek API.", 
                variant: "danger" 
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 bg-light rounded shadow my-3">
            <h4 className="border-bottom pb-2 mb-4">Buat Invoice Baru</h4>

            <Form onSubmit={handleSubmit}>
                <Row className="mb-3">
                    <Col md={6}>
                        <Form.Label>Pelanggan</Form.Label>
                        <Form.Select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
                            <option value="">-- Pilih Pelanggan --</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </Form.Select>
                    </Col>
                    <Col md={6}>
                        <Form.Group>
                            <Form.Label>Tanggal Faktur</Form.Label>
                            <Form.Control type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        </Form.Group>
                    </Col>
                </Row>

                <div className="table-responsive mb-3">
                    <Table bordered hover>
                        <thead className="table-dark">
                            <tr>
                                <th style={{width: '45%'}}>Deskripsi</th>
                                <th style={{width: '10%'}}>Qty</th>
                                <th style={{width: '20%'}}>Harga Satuan</th>
                                <th style={{width: '20%'}}>Subtotal</th>
                                <th style={{width: '5%'}}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((it, idx) => (
                                <tr key={idx}>
                                    <td>
                                        <Form.Control
                                            value={it.description}
                                            onChange={e => handleChangeItem(idx, "description", e.target.value)}
                                            placeholder="Nama produk/jasa"
                                            required
                                        />
                                    </td>
                                    <td>
                                        <Form.Control
                                            type="number"
                                            min="1"
                                            value={it.quantity}
                                            onChange={e => handleChangeItem(idx, "quantity", e.target.value)}
                                            required
                                        />
                                    </td>
                                    <td>
                                        <Form.Control
                                            type="number"
                                            min="0"
                                            value={it.price === 0 ? "" : it.price}
                                            onFocus={() => { if(it.price === 0) handleChangeItem(idx, "price", ""); }}
                                            onBlur={(e) => { if(e.target.value === "" || e.target.value === null) handleChangeItem(idx, "price", 0); }}
                                            onChange={e => handleChangeItem(idx, "price", e.target.value)}
                                            required
                                        />
                                    </td>
                                    <td className="align-middle fw-bold">{formatCurrency(it.quantity * it.price)}</td>
                                    <td className="text-center align-middle">
                                        <Button variant="danger" size="sm" onClick={() => handleRemoveItem(idx)} disabled={items.length === 1}>✕</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-4">
                    <Button variant="outline-secondary" onClick={handleAddItem}>+ Tambah Item</Button>
                    <h5 className="fw-bold">Total: <span className="text-primary">{formatCurrency(total)}</span></h5>
                </div>

                <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" className="me-2" />
                            Menyimpan...
                        </>
                    ) : (
                        '💾 Simpan Invoice'
                    )}
                </Button>
            </Form>

            {/* Toast Container */}
            <ToastContainer position="top-end" className="p-3">
                <Toast 
                    onClose={() => setToast({ ...toast, show: false })} 
                    show={toast.show} 
                    bg={toast.variant} 
                    delay={4000} 
                    autohide
                >
                    <Toast.Body 
                        style={{ color: toast.variant === "light" ? "black" : "white" }}
                    >
                        {toast.message}
                    </Toast.Body>
                </Toast>
            </ToastContainer>
        </div>
    );
}

export default InvoiceForm;
