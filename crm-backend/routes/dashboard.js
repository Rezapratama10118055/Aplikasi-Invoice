const express = require("express");
const router = express.Router();
const db = require("../db/connection");

// Dashboard stats
router.get("/", async (req, res) => {
  try {
    // Total customers
    const [customers] = await db.promise().query("SELECT COUNT(*) AS total FROM customers");
    const total_customers = customers[0].total;

    // Total invoices & total revenue
    const [invoices] = await db.promise().query("SELECT COUNT(*) AS total_invoices, SUM(total) AS total_revenue FROM invoices");
    const total_invoices = invoices[0].total_invoices || 0;
    const total_revenue = invoices[0].total_revenue || 0;

    // Revenue per month (misal 12 bulan terakhir)
    const [monthly] = await db.promise().query(`
      SELECT DATE_FORMAT(date, '%b') AS month, SUM(total) AS revenue
      FROM invoices
      GROUP BY YEAR(date), MONTH(date)
      ORDER BY date ASC
    `);

    res.json({
      total_customers,
      total_invoices,
      total_revenue,
      revenue_chart: monthly
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data dashboard" });
  }
});

module.exports = router;
