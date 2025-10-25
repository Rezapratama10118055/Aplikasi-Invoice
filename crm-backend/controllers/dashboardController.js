// backend/controllers/dashboardController.js
const db = require("../db/connection");

exports.getDashboardStats = (req, res) => {
  const sql = `
    SELECT 
      (SELECT COUNT(*) FROM customers) AS total_customers,
      (SELECT COUNT(*) FROM invoices) AS total_invoices,
      (SELECT COALESCE(SUM(total), 0) FROM invoices) AS total_revenue
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Error fetching dashboard data:", err);
      return res.status(500).json({ message: "Gagal mengambil data dashboard" });
    }

    res.json(result[0]);
  });
};
