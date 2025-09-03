// src/App.js
import React, { useState } from "react";
import Dashboard from "./Dashboard";
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [generalError, setGeneralError] = useState("");
  const [activateEmail, setActivateEmail] = useState("");

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    // Simulate login
    if (loginData.email && loginData.password) setIsLoggedIn(true);
    else setGeneralError("Please enter email and password");
  };

  const handleActivate = (e) => {
    e.preventDefault();
    alert(`Activation email: ${activateEmail}`);
  };

  if (!isLoggedIn) {
    return (
      <div className="d-flex min-vh-100">
        {/* Left - Login */}
        <div className="w-50 d-flex flex-column justify-content-center align-items-center p-4">
          <h2 className="mb-3">Login</h2>
          {generalError && <div className="alert alert-danger">{generalError}</div>}
          <form className="w-75" onSubmit={handleLogin}>
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="form-control mb-2"
              value={loginData.email}
              onChange={handleLoginChange}
              required
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="form-control mb-2"
              value={loginData.password}
              onChange={handleLoginChange}
              required
            />
            <button type="submit" className="btn btn-primary w-100">Login</button>
          </form>
          <button className="btn btn-link mt-2 p-0">I forgot my password</button>
        </div>

        {/* Right - Activate */}
        <div className="w-50 d-flex flex-column justify-content-center align-items-center" style={{ backgroundColor: "#cce7ff" }}>
          <div className="w-75">
            <h2 className="mb-4">Activate Account</h2>
            <form onSubmit={handleActivate}>
              <div className="mb-3">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={activateEmail}
                  onChange={(e) => setActivateEmail(e.target.value)}
                  className="form-control"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-100">Continue</button>
            </form>
            <p className="mt-3 text-center" style={{ fontSize: "0.9rem" }}>
              <strong>Note:</strong> Please use the email address sent to you in the welcome email.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <Dashboard />;
}

export default App;
