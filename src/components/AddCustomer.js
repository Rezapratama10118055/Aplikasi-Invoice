import React, { useState } from "react";
import axios from "axios";
import { Form, Button, Alert } from "react-bootstrap";

function AddCustomer({ onAdded }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(false);
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/customers", { name, email, phone });

      // Pastikan backend mengirim { message: "Customer added", id: ... }
      if (res.status === 201 || res.status === 200) {
        setSuccess(true);
        setError("");
        onAdded();        // update tabel di parent
        setName("");
        setEmail("");
        setPhone("");
      } else {
        setError(res.data?.error || "Something went wrong");
      }

    } catch (err) {
      console.error(err);
      // Pastikan error message adalah string, bukan object
      const msg = err.response?.data?.error || err.message || "Something went wrong";
      setError(msg);
    }
  };

  return (
    <div className="p-4 bg-light rounded shadow" style={{ maxWidth: "500px", margin: "20px auto" }}>
      <h3 className="mb-3">Add New Customer</h3>

      {success && <Alert variant="success">Customer berhasil disimpan!</Alert>}
      {error && <Alert variant="danger">{typeof error === "string" ? error : JSON.stringify(error)}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="formName">
          <Form.Label>Name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="formEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="formPhone">
          <Form.Label>Phone</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter phone"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
          />
        </Form.Group>

        <Button variant="primary" type="submit" className="w-100">
          Save Customer
        </Button>
      </Form>
    </div>
  );
}

export default AddCustomer;
