// src/Dashboard.js
import React, { useState } from "react";
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';
import 'bootstrap/dist/css/bootstrap.min.css';

function Dashboard() {
  const [date, setDate] = useState(new Date());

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
    { week: "May 5", value: 1000 },
    { week: "May 12", value: 1800 },
    { week: "May 17", value: 2200 },
    { week: "May 25", value: 1500 },
    { week: "May 31", value: 2313 },
  ];

  const COLORS = ["#8884d8", "#FF8042", "#FFBB28", "#FF6666", "#00C49F", "#0088FE", "#AA66CC"];

  return (
    <div className="d-flex" style={{ height: "100vh" }}>
      {/* Sidebar */}
      <div className="bg-dark text-white p-3" style={{ width: "250px" }}>
        <h5 className="mb-4">Dashboard - Admin</h5>
        <ul className="nav flex-column">
          <li className="nav-item"><a className="nav-link text-white" href="#">Dashboard</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">New Accounts</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">Accounts</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">Client Management</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">Payments</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">Reports</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">Letters</a></li>
          <li className="nav-item"><a className="nav-link text-white" href="#">InfinitiONE</a></li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 p-4">
        {/* Banner */}
        <div className="alert alert-warning text-center">
          Heads up! Monday October 9th is a bank holiday. ACH activity may be delayed.
        </div>

        {/* Top Bar */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3>Dashboard</h3>
          <div>

            <div className="d-flex gap-2">
                <button className="btn btn-outline-primary">Search Everything</button>           
                <button className="btn btn-primary">Search</button>           
            </div>
            <span className="me-3">Welcome, Aaron</span>
            <a href="#" className="me-2">My Account</a>
            <a href="#">Log Out</a>
          </div>
        </div>

        {/* Grid Layout */}
        <div className="row">
          {/* Calendar & Action Items */}
          <div className="col-md-4 mb-4">
            <div className="card p-4 shadow-sm" style={{ backgroundColor: "#e6f2ff", border: "1px solid #cce6ff" }}>
              <h4>Action Items</h4>
              <Calendar value={date} onChange={setDate} />
              <div className="mt-3">
              <h5>Action Insights</h5>
              </div>
              <div className="mt">
                <h12>Upcoming Expirations</h12>
                <ul>
                  <li>223-214  Michael Fanelli  5/18/25</li>
                  <li>624-46431  Comp Key  5/20/25</li>
                  <li>5297-955639 Tamara White  5/25/25</li>
                </ul>
                <h6>Upcoming Renewals</h6>
                <ul>
                  <li>624-56 Elizabeth Novotny 5/19/25</li>
                  <li>5397-954 Sherryl Atkins  5/23/25</li>
                  <li>5297-959476 Monica Sparaco  5/29/25</li>
                </ul>
              </div>
            </div>
          </div>

          

          {/* Reports & Quick Links */}
          <div className="col-md-8 mb-4">
            <div className="row">
              <div className="col-md-6">
                <div className="card p-3 mb-3">
                  <h5>Reports</h5>
                  <div className="d-flex gap-2">
                    <button className="btn btn-primary">Report Builder</button>
                    <button className="btn btn-primary">Report Queue</button>
                  </div>
                    <ul>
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

              <div className="col-md-6">
                <div className="card p-3 mb-3">
                  <h5>Quick Links</h5>
                  <div className="d-grid gap-2">
                    <button className="btn btn-primary">Add Contract</button>
                    <button className="btn btn-primary">Add Account</button>
                    <button className="btn btn-primary">Add Client</button>
                    <button className="btn btn-primary">Add Payment</button>
                    <button className="btn btn-primary">Report Payment</button>
                    <button className="btn btn-primary">Issue Credit</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="col-md-6 mb-4">
            <div className="card p-3">
              <h5>Account Status</h5>
              <PieChart width={300} height={300}>
                <Pie
                  data={accountStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  dataKey="value"
                >
                  {accountStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </div>
          </div>

          <div className="col-md-6 mb-4">
            <div className="card p-3">
              <h5>Weekly Cash Receipts</h5>
              <BarChart width={350} height={250} data={weeklyCashReceipts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
