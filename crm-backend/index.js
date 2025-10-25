const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

// Import routes
const customerRoutes = require("./routes/customers");
const invoiceRoutes = require("./routes/invoices");
const dashboardRoutes = require("./routes/dashboard"); // ✅ Tambahkan ini

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json()); // supaya bisa baca data JSON dari frontend

// Routes
app.use("/api/customers", customerRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/dashboard", dashboardRoutes); // ✅ Tambahkan ini

// Default route
app.get("/", (req, res) => {
  res.send("CRM API is running 🚀");
});

// Jalankan server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
