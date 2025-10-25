import React from "react";
import { Nav } from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";

function Sidebar() {
  return (
    <div
      className="bg-light p-3 border-end"
      style={{ width: "250px", minHeight: "100vh" }}
    >
      <h5 className="mb-4">Menu</h5>
      <Nav className="flex-column">
        <LinkContainer to="/">
          <Nav.Link>🏠 Dashboard</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/customers">
          <Nav.Link>👥 Customers</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/invoices">
          <Nav.Link>🧾 Invoices</Nav.Link>
        </LinkContainer>
      </Nav>
    </div>
  );
}

export default Sidebar;
