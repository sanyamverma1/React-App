// src/Dashboard.js
import React, { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaPlus, FaFileInvoice, FaMoneyBillAlt } from "react-icons/fa";
import ItemsCRUD from "./ItemsCRUD"; // make sure the path is correct

export default function Dashboard() {
  const [date, setDate] = useState(new Date());
  const [activePage, setActivePage] = useState("dashboard");

  const accountStatusData = [
    { name: "Canceled", value: 80 },
    { name: "Bad Debt", value: 3 },
    { name: "Expired", value: 128 },
    { name: "Delinquent", value: 7 },
    { name: "Active", value: 8 },
    { name: "Frozen", value: 31 },
    { name: "Paid In Full", value: 12 },
  ];

  const weeklyCashReceipts = [
    { week: "May 5", $: 1000 },
    { week: "May 12", $: 1800 },
    { week: "May 17", $: 2200 },
    { week: "May 25", $: 1500 },
    { week: "May 31", $: 2313 },
  ];

  const COLORS = [
    "#7C4DFF",
    "#FF8A65",
    "#FFD54F",
    "#FF6B6B",
    "#4CAF50",
    "#42A5F5",
    "#9C27B0",
  ];

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside
        className="p-3"
        style={{
          width: 220,
          minHeight: "100vh",
          backgroundColor: "#f8f9fa",
          borderRight: "1px solid #dee2e6",
        }}
      >
        <div style={{ marginTop: 150 }}>
          <div className="d-flex flex-column gap-2">
            {/* Dashboard Button */}
            <button
              className={`btn text-start ${
                activePage === "dashboard" ? "btn-primary" : "btn-light"
              }`}
              onClick={() => setActivePage("dashboard")}
            >
              Dashboard
            </button>

            {/* Accounts Button */}
            <button
              className={`btn text-start mt-3 ${
                activePage === "accounts" ? "btn-primary" : "btn-light"
              }`}
              onClick={() => setActivePage("accounts")}
            >
              Accounts
            </button>

            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              New Accounts
            </a>
            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              Client Management
            </a>
            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              Payments
            </a>
            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              Reports
            </a>
            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              Letters
            </a>
            <hr className="my-1" />
            <a href="#" className="text-decoration-none text-dark">
              InfinitiONE
            </a>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-grow-1">
        {/* Banner */}
        <div className="alert alert-warning text-center mb-3">
          ⚠️ Heads up! Monday October 9th is a bank holiday. ACH activity may be
          delayed.
        </div>

        {/* Top bar */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="m-0">Dashboard</h3>
          <div className="d-flex align-items-center gap-5">
            <div
              className="input-group input-group-sm"
              style={{ maxWidth: 300 }}
            >
              <input
                type="text"
                className="form-control"
                placeholder="Search Everything..."
              />
              <button className="btn btn-primary" type="button">
                Search
              </button>
            </div>

            <span className="ms-auto">Welcome, Aaron</span>

            <a href="#" className="ms-3">
              My Account
            </a>
            <a href="#" className="ms-2">
              Log Out
            </a>
          </div>
        </div>

        {/* Conditional content */}
        {activePage === "dashboard" && (
          <div className="row g-3">
            {/* Left column */}
            <div className="col-md-3">
              <div
                className="card h-100 shadow-sm"
                style={{
                  minHeight: 560,
                  background: "#eaf6ff",
                  borderColor: "#d8eefb",
                }}
              >
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">Action Items</h5>
                  <div style={{ maxWidth: "100%", marginBottom: 12 }}>
                    <Calendar value={date} onChange={setDate} />
                  </div>
                  <div className="mt-2">
                    <h6 className="small">Action Insights</h6>
                    <div className="small mb-2">
                      <h12>Upcoming Expirations</h12>
                      <ul className="small mt-1">
                        {[
                          "223-214    Michael Fanelli 5/18/25",
                          "624-46431 Comp Key 5/20/25",
                          "5297-955639 Tamara White  5/25/25",
                        ].map((item, idx) => (
                          <li
                            key={idx}
                            className="mb-1"
                            style={{ color: "#007bff", fontWeight: 500 }}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="small">
                      <h12>Upcoming Renewals</h12>
                      <ul className="small mt-1">
                        {[
                          "624-56 Elizabeth Novotny  5/19/25",
                          "5397-954 Sherryl Atkins  5/23/25",
                          "5297-959476 Monica Sparaco  5/29/25",
                        ].map((item, idx) => (
                          <li
                            key={idx}
                            className="mb-1"
                            style={{ color: "#007bff", fontWeight: 500 }}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-auto" />
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="col-md-9">
              {/* Reports + Quick Links */}
              <div className="row g-3">
                <div className="col-md-7">
                  <div
                    className="card shadow-sm h-100"
                    style={{ minHeight: 240, overflowY: "auto" }}
                  >
                    <div className="card-body">
                      <h5 className="card-title">Reports</h5>
                      <div className="mb-2">
                        <button className="btn btn-primary btn-sm me-2">
                          Report Builder
                        </button>
                        <button className="btn btn-primary btn-sm">
                          Report Queue
                        </button>
                      </div>
                      <ul className="small mb-0">
                        <li><a href="#">Weekly Cash Receipts</a></li>
                        <li><a href="#">Cash Management</a></li>
                        <li><a href="#">Client Management</a></li>
                        <li><a href="#">Batch Summary</a></li>
                        <li><a href="#">New Account</a></li>
                        <li><a href="#">Renewal</a></li>
                        <li><a href="#">Fading</a></li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="col-md-5">
                  <div
                    className="card shadow-sm h-100"
                    style={{ minHeight: 240, overflowY: "auto" }}
                  >
                    <div className="card-body">
                      <h5 className="card-title">Quick Links</h5>
                      <div className="row g-2">
                        {[
                          { label: "Add Contract", icon: <FaPlus /> },
                          { label: "Add Account", icon: <FaPlus /> },
                          { label: "Add Client", icon: <FaPlus /> },
                          { label: "Add Payment", icon: <FaMoneyBillAlt /> },
                          { label: "Report Payment", icon: <FaFileInvoice /> },
                          { label: "Issue Credit", icon: <FaMoneyBillAlt /> },
                        ].map((item, idx) => (
                          <div className="col-4 col-md-4" key={idx}>
                            <button
                              className="btn btn-primary w-100 d-flex flex-column align-items-center justify-content-center"
                              style={{ height: 80, borderRadius: 8 }}
                            >
                              <div style={{ fontSize: 24 }}>{item.icon}</div>
                              <div style={{ fontSize: 12, marginTop: 4 }}>{item.label}</div>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="row g-3 mt-0" style={{ marginTop: 12 }}>
                <div className="col-md-6">
                  <div className="card shadow-sm h-100" style={{ minHeight: 300 }}>
                    <div className="card-body">
                      <h5 className="card-title">Account Status</h5>
                      <div className="d-flex align-items-center" style={{ gap: 16 }}>
                        <div style={{ width: "60%", height: 240 }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={accountStatusData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={60}
                                outerRadius={90}
                                paddingAngle={2}
                                startAngle={90}
                                endAngle={-270}
                                stroke="#fff"
                              >
                                {accountStatusData.map((_, idx) => (
                                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div style={{ width: "40%" }}>
                          <ul className="m-0 p-0" style={{ listStyle: "none" }}>
                            {accountStatusData.map((item, idx) => (
                              <li key={idx} className="d-flex justify-content-between align-items-center mb-2">
                                <div className="d-flex align-items-center">
                                  <span
                                    style={{
                                      width: 14,
                                      height: 14,
                                      display: "inline-block",
                                      background: COLORS[idx % COLORS.length],
                                      borderRadius: 3,
                                      marginRight: 8,
                                    }}
                                  />
                                  <span className="small">{item.name}</span>
                                </div>
                                <span className="small fw-semibold">{item.value}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="card shadow-sm h-100" style={{ minHeight: 300 }}>
                    <div className="card-body">
                      <h5 className="card-title">Weekly Cash Receipts</h5>
                      <div style={{ width: "100%", height: 240 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyCashReceipts} margin={{ left: 0, right: 8 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="week" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="$" fill="#7C4DFF" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePage === "accounts" && (
          <div className="container mt-4">
            <h3>Accounts</h3>
            <ItemsCRUD />
          </div>
        )}
      </main>
    </div>
  );
}
