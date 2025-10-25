const db = require("../db/connection");

// Helper untuk generate invoice_number otomatis
const generateInvoiceNumber = () => {
  const now = new Date();
  return `INV-${now.getFullYear()}${(now.getMonth() + 1)
    .toString()
    .padStart(2, "0")}${now.getDate().toString().padStart(2, "0")}-${Date.now()}`;
};

// =======================================================
// === 1. CREATE INVOICE (TRANSAKSI) ===
// =======================================================
exports.createInvoice = (req, res) => {
  const { customer_id, date, items } = req.body;

  if (!customer_id || !date || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Data faktur tidak lengkap." });
  }

  const total = items.reduce((sum, item) => {
    const qty = parseInt(item.quantity) || 0;
    const price = parseFloat(item.price) || 0;
    return sum + qty * price;
  }, 0);

  if (total <= 0) {
    return res.status(400).json({ message: "Total faktur tidak boleh nol atau negatif." });
  }

  const invoice_number = generateInvoiceNumber();

  db.getConnection((connErr, connection) => {
    if (connErr) {
      console.error("Error getting connection:", connErr);
      return res.status(500).json({ message: "Gagal menghubungkan ke database." });
    }

    connection.beginTransaction(err => {
      if (err) {
        connection.release();
        return res.status(500).json({ message: "Gagal memulai transaksi." });
      }

      // INSERT ke tabel invoices
      const invoiceSql = `
        INSERT INTO invoices (customer_id, invoice_number, date, total)
        VALUES (?, ?, ?, ?)
      `;
      const invoiceValues = [customer_id, invoice_number, date, total];

      connection.query(invoiceSql, invoiceValues, (errA, resultA) => {
        if (errA) {
          return connection.rollback(() => {
            connection.release();
            console.error("Error inserting invoice:", errA);
            res.status(500).json({
              message: "ID Pelanggan tidak valid atau gagal menambah faktur utama.",
            });
          });
        }

        const invoiceId = resultA.insertId;

        // INSERT ke tabel invoice_items
        const itemSql = `
          INSERT INTO invoice_items (invoice_id, description, quantity, price)
          VALUES ?
        `;
        const itemValues = items.map(item => [
          invoiceId,
          item.description || "-",
          parseInt(item.quantity) || 1,
          parseFloat(item.price) || 0,
        ]);

        connection.query(itemSql, [itemValues], errB => {
          if (errB) {
            return connection.rollback(() => {
              connection.release();
              console.error("Error inserting invoice items:", errB);
              res.status(500).json({ message: "Gagal menambah detail item faktur." });
            });
          }

          connection.commit(commitErr => {
            connection.release();
            if (commitErr) {
              console.error("Error committing transaction:", commitErr);
              return res.status(500).json({ message: "Gagal menyelesaikan transaksi." });
            }
            res.json({
              message: "Invoice berhasil ditambahkan",
              invoice_id: invoiceId,
              invoice_number,
            });
          });
        });
      });
    });
  });
};

// =======================================================
// === 2. GET ALL INVOICES (DENGAN CUSTOMER + ITEMS) ===
// =======================================================
exports.getInvoices = (req, res) => {
  const sql = `
    SELECT 
      i.id AS invoice_id,
      i.invoice_number,
      i.date,
      i.total,
      c.id AS customer_id,
      c.name AS customer_name,
      it.id AS item_id,
      it.description,
      it.quantity,
      it.price
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN invoice_items it ON i.id = it.invoice_id
    ORDER BY i.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.error("Error fetching invoices:", err);
      return res.status(500).json({ message: "Gagal mengambil data invoice" });
    }

    // Gabungkan item berdasarkan invoice_id
    const invoices = {};
    result.forEach(row => {
      if (!invoices[row.invoice_id]) {
        invoices[row.invoice_id] = {
          id: row.invoice_id,
          invoice_number: row.invoice_number,
          date: row.date,
          total: row.total,
          customer: {
            id: row.customer_id,
            name: row.customer_name,
          },
          items: [],
        };
      }

      if (row.item_id) {
        invoices[row.invoice_id].items.push({
          id: row.item_id,
          description: row.description,
          quantity: row.quantity,
          price: row.price,
        });
      }
    });

    res.json(Object.values(invoices));
  });
};

// =======================================================
// === 3. GET INVOICE BY ID (DETAIL LENGKAP) ===
// =======================================================
exports.getInvoiceById = (req, res) => {
  const { id } = req.params;

  const invoiceSql = `
    SELECT 
      i.id, i.invoice_number, i.date, i.total,
      c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    WHERE i.id = ?
  `;

  const itemsSql = `
    SELECT id, description, quantity, price 
    FROM invoice_items 
    WHERE invoice_id = ?
  `;

  db.query(invoiceSql, [id], (err, invoiceResult) => {
    if (err) {
      console.error("Error fetching invoice detail:", err);
      return res.status(500).json({ message: "Gagal mengambil data faktur utama." });
    }

    if (invoiceResult.length === 0) {
      return res.status(404).json({ message: "Faktur tidak ditemukan." });
    }

    const invoiceData = invoiceResult[0];

    db.query(itemsSql, [id], (err2, itemsResult) => {
      if (err2) {
        console.error("Error fetching items:", err2);
        return res.status(500).json({ message: "Gagal mengambil item faktur." });
      }

      res.json({
        id: invoiceData.id,
        invoice_number: invoiceData.invoice_number,
        date: invoiceData.date,
        total: invoiceData.total,
        customer: {
          name: invoiceData.customer_name,
          email: invoiceData.customer_email,
          phone: invoiceData.customer_phone,
        },
        items: itemsResult,
      });
    });
  });
};
