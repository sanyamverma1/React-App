import React, { useState, useEffect } from "react";
import Dashboard from "./Dashboard";
import "bootstrap/dist/css/bootstrap.min.css";
import LoginIcon from "./assets/icons/LoginIcon.svg";
import LockIcon from "./assets/icons/lock.svg";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // ---------------------- Login ----------------------
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [generalError, setGeneralError] = useState("");
  const [emailError, setEmailError] = useState("");

  // ---------------------- Registration ----------------------
  const [registerData, setRegisterData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // ---------------------- Activate Account ----------------------
  const [activateEmail, setActivateEmail] = useState("");
  const [activateError, setActivateError] = useState("");
  const [activateStatus, setActivateStatus] = useState("");

  // ---------------------- Forgot Password ----------------------
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStatus, setForgotStatus] = useState("");
  const [forgotError, setForgotError] = useState("");

  // ---------------------- Handlers ----------------------
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData({ ...loginData, [name]: value });
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData({ ...registerData, [name]: value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setGeneralError("");
    setEmailError("");

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData),
        }
      );
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        setIsLoggedIn(true); // login successful, hide forms
      } else {
        // handle errors
        if (data.error.includes("User not found")) {
          setEmailError("No account found with this email address.");
        } else {
          setGeneralError(data.error || "An error occurred. Try again.");
        }
      }
    } catch (err) {
      setGeneralError("Network error. Please try again.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");

    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: registerData.email,
            password: registerData.password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setRegisterSuccess(true);
        setActivateEmail(registerData.email);
      } else {
        setRegisterError(data.error || "Registration failed.");
      }
    } catch (err) {
      setRegisterError("Server error. Try again later.");
    }
  };

  const handleActivate = async (e) => {
    e.preventDefault();
    setActivateError("");
    setActivateStatus("");

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/auth/activate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: activateEmail }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setActivateStatus(
          `A confirmation email was sent to ${activateEmail}. Please click the link in that email to finalize your account.`
        );
      } else {
        if (data.error === "Account already activated") {
          setActivateStatus(
            `A confirmation email was sent to ${activateEmail}. Please click the link in that email to finalize your account.`
          );
        } else if (data.error === "Sorry. That email address cannot be found") {
          setActivateError("Sorry, that email address cannot be found.");
        } else {
          setActivateError(data.error || "Activation failed.");
        }
      }
    } catch (err) {
      setActivateError("Server error. Try again later.");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginData({ email: "", password: "" });
    localStorage.removeItem("token");
  };

  const handleForgotPassword = async (e) => {
  e.preventDefault();
  setForgotError("");
  setForgotStatus("");

  try {
    const response = await fetch(
      `${process.env.REACT_APP_API_URL}/api/auth/forgot-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      setForgotStatus(
        `Password reset instructions have been sent to ${forgotEmail}.`
      );
    } else {
      setForgotError(data.error || "Password reset failed.");
    }
  } catch (err) {
    setForgotError("Server error. Please try again later.");
  }
};

  // ---------------------- JSX ----------------------
if (!isLoggedIn) {
  return (
    <div className="d-flex min-vh-100">
      {/* Inline CSS for placeholders and labels */}
      <style>
        {`
          ::placeholder {
            color: #6c757d !important; /* grey placeholders */
            opacity: 1;
          }
          label {
            font-weight: bold;
          }
        `}
      </style>

      {/* Left - Login */}
          <div className="w-50 d-flex justify-content-center align-items-center">
            <div style={{ width: "300px" }} className="d-flex flex-column">
              {/* Icon and heading on same line, compact */}
              <div className="d-flex align-items-center mb-3" style={{ flexWrap: "wrap" }}>
                <img
                  src={LoginIcon}
                  alt="Login Icon"
                  style={{ width: "36px", height: "36px", marginRight: "8px" }}
                />
                <h2 className="mb-0" style={{ fontSize: "1.25rem", flex: 1, minWidth: 0 }}>
                  Account Login
                </h2>
              </div>

              {generalError && <div className="alert alert-danger w-100">{generalError}</div>}

              <form onSubmit={handleLogin} className="d-flex flex-column w-100">
                <div className="mb-3 w-100">
                  <label>Email Address</label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="form-control"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    required
                  />
                  {emailError && <div className="text-danger small mt-1">{emailError}</div>}
                </div>
                <div className="mb-3 w-100">
                  <label>Password</label>
                  <input
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    className="form-control"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-50 mt-2">
                  Login
                </button>
                <p
                  className="mt-2"
                  style={{ cursor: "pointer", fontSize: "0.9rem", fontWeight: "bold",
                    textDecoration: "underline",color: "#0d6efd",}}
                  onClick={() => setForgotEmail(loginData.email || "")}
                  data-bs-toggle="modal"
                  data-bs-target="#forgotPasswordModal"
                >
                 I forgot your password?
                </p>
              </form>
            </div>
          </div>

      {/* Right - Register or Activate */}
        <div
          className="w-50 d-flex flex-column justify-content-center align-items-center"
          style={{ backgroundColor: "#cce7ff" }}
        >
          <div className="w-75">
            {!registerSuccess ? (
              <>
                {/* Register heading */}
                <div className="d-flex align-items-center mb-3" style={{ flexWrap: "wrap" }}>
                  <h2 className="mb-0" style={{ fontSize: "1.25rem", flex: 1, minWidth: 0 }}>
                    Create Account
                  </h2>
                </div>

                {registerError && <div className="text-danger mb-2">{registerError}</div>}

                <form onSubmit={handleRegister}>
                  <div className="mb-3">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      className="form-control w-50"
                      value={registerData.email}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label>Password</label>
                    <input
                      type="password"
                      name="password"
                      placeholder="Enter your password"
                      className="form-control w-50"
                      value={registerData.password}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label>Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      placeholder="Confirm password"
                      className="form-control w-50"
                      value={registerData.confirmPassword}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary w-10">
                    Create Account
                  </button>
                </form>
                <p className="mt-3 text-center" style={{ fontSize: "0.9rem" }}>
                  <strong>Note:</strong> Please use the email address sent to you in the welcome email containing your billing contract.
                </p>
              </>
            ) : (
              <>
                {/* Activate heading */}
                <div
                  className="d-flex align-items-center mb-3"
                  style={{ flexWrap: "wrap" }}
                >
                  <img
                    src={LockIcon}
                    alt="Lock Icon"
                    style={{ width: "36px", height: "36px", marginRight: "8px" }}
                  />
                  <h2 className="mb-0" style={{ fontSize: "1.25rem", flex: 1, minWidth: 0 }}>
                    Activate Account
                  </h2>
                </div>

                {activateStatus ? (
                  <div className="alert alert-success">{activateStatus}</div>
                ) : (
                  <form onSubmit={handleActivate}>
                    <div className="mb-3">
                      <label>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={activateEmail}
                        onChange={(e) => setActivateEmail(e.target.value)}
                        className="form-control w-50"
                        placeholder="Enter your email"
                        required
                      />
                      {activateError && (
                        <div className="text-danger small mt-1">{activateError}</div>
                      )}
                    </div>
                    <button type="submit" className="btn btn-primary px-4">
                      Continue
                    </button>
                  </form>
                )}
                <p className="mt-3 text-center" style={{ fontSize: "0.9rem" }}>
                  <strong>Note:</strong> Please use the email address sent to you in the welcome email containing your billing contract.
                </p>
              </>
            )}
          </div>
        </div>
    </div>
  );
}

        {/* Forgot Password Modal */}
      <div
        className="modal fade"
        id="forgotPasswordModal"
        tabIndex="-1"
        aria-labelledby="forgotPasswordModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="forgotPasswordModalLabel">
                Reset Password
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              {forgotStatus ? (
                <div className="alert alert-success">{forgotStatus}</div>
              ) : (
                <form onSubmit={handleForgotPassword}>
                  <div className="mb-3">
                    <label>Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your registered email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                    />
                  </div>
                  {forgotError && (
                    <div className="text-danger small mb-2">{forgotError}</div>
                  )}
                  <button type="submit" className="btn btn-primary">
                    Send Reset Link
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

return <Dashboard setIsLoggedIn={setIsLoggedIn} onLogout={handleLogout} />;
}

export default App;
