import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Spinner, Alert, Button, Modal, Form } from "react-bootstrap";

function CustomerTable({ refresh = false, onUpdated }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState({ id: "", name: "", email: "", phone: "" });
  const [successMsg, setSuccessMsg] = useState("");

  // Fetch data
  const fetchCustomers = () => {
    setLoading(true);
    setError("");
    axios.get("http://localhost:5000/api/customers")
      .then(res => {
        if (Array.isArray(res.data)) setCustomers(res.data);
        else {
          setCustomers([]);
          setError("Invalid data format from server");
        }
      })
      .catch(err => {
        setCustomers([]);
        setError(err.response?.data?.error || err.message || "Failed to fetch customers");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCustomers();
  }, [refresh]);

  // Delete customer
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    axios.delete(`http://localhost:5000/api/customers/${id}`)
      .then(res => {
        setSuccessMsg("Customer deleted successfully");
        fetchCustomers();
        if(onUpdated) onUpdated();
      })
      .catch(err => {
        setError(err.response?.data?.error || "Failed to delete customer");
      });
  };

  // Edit customer
  const handleEditClick = (customer) => {
    setEditCustomer(customer);
    setShowModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    axios.put(`http://localhost:5000/api/customers/${editCustomer.id}`, editCustomer)
      .then(res => {
        setSuccessMsg("Customer updated successfully");
        setShowModal(false);
        fetchCustomers();
        if(onUpdated) onUpdated();
      })
      .catch(err => {
        setError(err.response?.data?.error || "Failed to update customer");
      });
  };

  if (loading) return (
    <div className="text-center my-5">
      <Spinner animation="border" variant="primary" />
      <p>Loading customers...</p>
    </div>
  );

  return (
    <div className="table-responsive my-4">
      {successMsg && <Alert variant="success">{successMsg}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {customers.length === 0 ? (
        <Alert variant="info">No customers found</Alert>
      ) : (
        <Table striped bordered hover>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>
                  <Button variant="warning" size="sm" onClick={() => handleEditClick(c)} className="me-2">Edit</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(c.id)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {/* Modal Edit */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Customer</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleEditSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={editCustomer.name}
                onChange={e => setEditCustomer({...editCustomer, name: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={editCustomer.email}
                onChange={e => setEditCustomer({...editCustomer, email: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="text"
                value={editCustomer.phone}
                onChange={e => setEditCustomer({...editCustomer, phone: e.target.value})}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit">Save Changes</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default CustomerTable;
