const express = require("express");
const router = express.Router();
const invoiceController = require("../controllers/invoiceController");

// ✅ Pastikan semua handler adalah fungsi dari controller
router.post("/", invoiceController.createInvoice);
router.get("/", invoiceController.getInvoices);
router.get("/:id", invoiceController.getInvoiceById);

// (optional) kalau nanti mau update / delete bisa ditambah:
router.put("/:id", (req, res) => res.send("Update belum dibuat"));
router.delete("/:id", (req, res) => res.send("Delete belum dibuat"));

module.exports = router;
