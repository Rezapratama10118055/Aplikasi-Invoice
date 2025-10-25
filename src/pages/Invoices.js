import React, { useState } from "react";
import { Container, Button, Toast, ToastContainer } from "react-bootstrap";
import InvoiceForm from "../components/InvoiceForm";
import InvoiceTable from "../components/InvoiceTable";

function Invoices() {
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", variant: "success" });

  // Callback dari InvoiceForm saat berhasil menambahkan invoice
  const handleAdded = (message = "Invoice berhasil dibuat!") => {
    setToast({ show: true, message, variant: "success" });
    setShowForm(false);
    setRefresh(prev => !prev);
  };

  return (
    <Container className="my-4">
      <h2 className="mb-4">Invoices</h2>

      <Button
        onClick={() => setShowForm(prev => !prev)}
        variant={showForm ? "secondary" : "primary"}
        className="mb-3"
      >
        {showForm ? "Tutup Form" : "Tambah Invoice"}
      </Button>

      {showForm && <InvoiceForm onAdded={handleAdded} />}
      <InvoiceTable refresh={refresh} />

      {/* Toast Container */}
      <ToastContainer position="top-end" className="p-3">
        <Toast
          show={toast.show}
          bg={toast.variant}
          onClose={() => setToast(prev => ({ ...prev, show: false }))}
          delay={3000}
          autohide
        >
          <Toast.Body className="text-white">{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}

export default Invoices;
