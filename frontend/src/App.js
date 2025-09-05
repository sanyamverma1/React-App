// src/App.js
import React, { useState } from "react";
import Dashboard from "./Dashboard";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [generalError, setGeneralError] = useState("");
  const [activateEmail, setActivateEmail] = useState("");

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setGeneralError("");

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        setIsLoggedIn(true);
      } else {
        setGeneralError(data.error || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setGeneralError("Server error. Try again later.");
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: activateEmail }),
      });
      const data = await response.json();
      alert(response.ok ? data.message : data.error);
    } catch (err) {
      alert("Server error. Try again later.");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="d-flex min-vh-100">
        {/* Left - Login */}
        <div className="w-50 d-flex flex-column justify-content-center align-items-center">
          <div className="w-75">
          <h2 className="mb-4">Account Login</h2>
          {generalError && <div className="alert alert-danger">{generalError}</div>}
          <form className="w-75" onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Email"
              className="form-control mb-2"
              value={loginData.email}
              onChange={handleLoginChange}
              required
            />
            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="form-control mb-2"
              value={loginData.password}
              onChange={handleLoginChange}
              required
            />
            <button type="submit" className="btn btn-primary px-4">Login</button>
          </form>
        </div>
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
              <button type="submit" className="btn btn-primary px-4">Continue</button>
            </form>
            <p className="mt-3 text-center" style={{ fontSize: "0.9rem" }}>
              <strong>Note:</strong> Please use the email address sent to you in the welcome 
                    email containing your biling contract.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <Dashboard setIsLoggedIn={setIsLoggedIn} />;
}

export default App;
