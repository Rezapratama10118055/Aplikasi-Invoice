import React, { useEffect, useState } from "react";
import { Row, Col, Card, Spinner, Alert } from "react-bootstrap";
import axios from "axios";
import { motion } from "framer-motion";
import { FaUsers, FaFileInvoiceDollar, FaMoneyBillWave } from "react-icons/fa";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/dashboard")
      .then((res) => {
        setStats(res.data);

        // Pastikan backend mengirim revenue_chart
        // Contoh format: [{ month: "Jan", revenue: 5000000 }, ...]
        if (res.data.revenue_chart && res.data.revenue_chart.length > 0) {
          setChartData(res.data.revenue_chart);
        }
      })
      .catch((err) => setError("Gagal mengambil data dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p>Memuat data dashboard...</p>
      </div>
    );

  if (error) return <Alert variant="danger">{error}</Alert>;

  const cards = [
    {
      title: "Total Customers",
      value: stats.total_customers,
      icon: <FaUsers size={30} />,
      bg: "bg-primary",
      color: "text-white",
    },
    {
      title: "Total Invoices",
      value: stats.total_invoices,
      icon: <FaFileInvoiceDollar size={30} />,
      bg: "bg-warning",
      color: "text-dark",
    },
    {
      title: "Total Revenue",
      value: `Rp ${Number(stats.total_revenue).toLocaleString("id-ID")}`,
      icon: <FaMoneyBillWave size={30} />,
      bg: "bg-success",
      color: "text-white",
    },
  ];

  return (
    <div className="p-4">
      <h3 className="mb-4">Dashboard</h3>

      {/* Statistik Cards */}
      <Row className="g-4 mb-4">
        {cards.map((card, idx) => (
          <Col md={4} key={idx}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2, duration: 0.5 }}
            >
              <Card className={`shadow-sm ${card.bg} ${card.color} dashboard-card`}>
                <Card.Body className="d-flex align-items-center">
                  <div className="me-3">{card.icon}</div>
                  <div>
                    <Card.Title className="mb-1">{card.title}</Card.Title>
                    <Card.Text className="fs-3 fw-bold">{card.value}</Card.Text>
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          </Col>
        ))}
      </Row>

      {/* Grafik Revenue */}
      <Card className="shadow-sm p-3">
        <Card.Title className="mb-3">Tren Revenue Per Bulan</Card.Title>
        {chartData.length === 0 ? (
          <p className="text-muted">Tidak ada data grafik</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString("id-ID")}`} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#8884d8"
                strokeWidth={3}
                dot={{ r: 5 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}

export default Dashboard;
