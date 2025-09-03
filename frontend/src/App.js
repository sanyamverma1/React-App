import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaEdit, FaTrash } from "react-icons/fa"; 
import { useParams } from "react-router-dom";

function App() {
  const { token } = useParams(); // token from email link
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [activateEmail, setActivateEmail] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [emailError, setEmailError] = useState("");

  // Form and CRUD
  const [input, setInput] = useState({
    name: "",
    message: "",
    agree: false,
    gender: "",
    role: "user",
    age: "",
    email: "",
    dob: "",
  });
  const [editId, setEditId] = useState(null);
  const [records, setRecords] = useState([]);

  // ---------------------- Fetch records ----------------------
  const fetchRecords = () => {
    fetch("http://localhost:5000/api/data")
      .then((res) => res.json())
      .then((data) => setRecords(data))
      .catch((err) => console.error("Error fetching data:", err));
  };

  // ---------------------- Verify Email from link ----------------------
  useEffect(() => {
    if (!token) return;
    fetch(`http://localhost:5000/api/auth/verify/${token}`)
      .then(res => res.text())
      .then(msg => alert(msg))
      .catch(err => console.error(err));
  }, [token]);

  // ---------------------- Register ----------------------
  const handleRegister = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          //name: "Test User",
         // email: "test@test.com",
          //password: "123456",
        }),
      });
      const data = await response.json();
      alert(data.message || data.error);
    } catch (error) {
      console.error("Error registering:", error);
      alert("Failed to register");
    }
  };

  // ---------------------- Forgot Password ----------------------
  const handleForgotPassword = () => {
    const email = prompt("Please enter your registered email:");
    if (!email) return;
    alert("Forgot password feature is not implemented yet"); // placeholder
  };

  // ---------------------- Login ----------------------
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setGeneralError("");
    setEmailError("");

    if (!loginData.email || !loginData.password) {
      alert("Please enter email & password");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "Please verify your email first") {
          setGeneralError("An error occurred. Please review.");
          setEmailError("Please verify your email first");
        } else if (data.error === "User not found") {
          setGeneralError("An error occurred. Please review.");
          setEmailError("No account found with this email address");
        } else if (data.error === "Invalid credentials") {
          setGeneralError("Invalid email or password.");
        } else {
          setGeneralError("Server error. Please try again later.");
        }
        return;
      }

      localStorage.setItem("token", data.token);
      setGeneralError("");
      setEmailError("");
      setIsLoggedIn(true);
      alert("Login successful!");
    } catch (err) {
      console.error(err);
      setGeneralError("Network error. Please try again.");
    }
  };

  // ---------------------- Manual Account Activation ----------------------
  const handleActivate = async (e) => {
    e.preventDefault();
    if (!activateEmail) {
      alert("Please enter your email.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: activateEmail.toLowerCase() }),
      });

      const data = await res.json();
      alert(data.message || data.error);
      if (res.ok && data.message?.includes("successfully")) {
        setActivateEmail("");
      }
    } catch (err) {
      console.error("Activation failed:", err);
      alert("Activation failed. Please try again.");
    }
  };

  // ---------------------- Logout ----------------------
  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginData({ email: "", password: "" });
  };

  // ---------------------- Form Handlers ----------------------
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setInput((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  const handleSubmit = async () => {
    if (!input.name || !input.email) {
      alert("Name and Email are required!");
      return;
    }
    try {
      let res;
      if (editId) {
        res = await fetch(`http://localhost:5000/api/data/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
      } else {
        res = await fetch("http://localhost:5000/api/data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });
      }

      const data = await res.json();
      if (res.ok && (data.savedRecord || data.updatedRecord)) {
        alert(data.message);
        resetForm();
        fetchRecords();
      } else {
        alert(data.error || "Failed to save record");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to save to MongoDB");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/data/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchRecords();
      } else {
        alert(data.error || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to delete record");
    }
  };

  const handleEdit = (record) => {
    setInput(record);
    setEditId(record._id);
  };

  const resetForm = () => {
    setInput({
      name: "",
      message: "",
      agree: false,
      gender: "",
      role: "user",
      age: "",
      email: "",
      dob: "",
    });
    setEditId(null);
  };

  // ---------------------- Render ----------------------
  if (!isLoggedIn) {
    return (
      <div className="d-flex min-vh-100">
        {/* Left - Login */}
        <div className="w-50 d-flex flex-column justify-content-center align-items-center p-4">
          <h2 className="mb-3">Login</h2>
          {generalError && <div className="alert alert-danger">{generalError}</div>}
          <form className="w-75" onSubmit={handleLogin}>
            <input
              name ="email"
              type="email"
              placeholder="Email"
              className="form-control mb-2"
              value={loginData.email}
              onChange={handleLoginChange}
              required
            />
            {emailError && <div className="text-danger small mb-2">{emailError}</div>}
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
          <button className="btn btn-link mt-2 p-0" onClick={handleForgotPassword}>
            I forgot my password
          </button>
        </div>

        {/* Right - Activate */}
        <div className="w-50 d-flex flex-column justify-content-center align-items-center" style={{ backgroundColor: "#cce7ff" }}>
          <div className="w-75">
            <h2 className="mb-4">Activate Account</h2>
            <form onSubmit={handleActivate}>
              <div className="mb-3">
                <label>Email Address</label>
                <input type="email" name="email" value={activateEmail} onChange={(e) => setActivateEmail(e.target.value)}
                  className="form-control" placeholder="Enter your email" required />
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

  // DASHBOARD + EXISTING FORM & TABLE
  return (
    <div
      className="min-vh-100 py-5"
      style={{
        background: "linear-gradient(to right, #83a4d4, #b6fbff)",
      }}
    >
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold text-dark">FrontEnd-BackEnd Project</h2>
          <button className="btn btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* FORM */}
        <div className="card shadow-lg border-0 rounded-4 mb-5">
          <div className="card-header bg-primary text-white fs-5 rounded-top-4">
            {editId ? "✏️ Edit Record" : "➕ Add New Record"}
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Name</label>
                <input
                  className="form-control"
                  name="name"
                  value={input.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  name="email"
                  value={input.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="row g-3 mt-2">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Role</label>
                <select
                  className="form-select"
                  name="role"
                  value={input.role}
                  onChange={handleChange}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Age</label>
                <input
                  type="number"
                  className="form-control"
                  name="age"
                  value={input.age}
                  onChange={handleChange}
                  placeholder="Enter your age"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="form-label fw-semibold">Date of Birth</label>
              <input
                type="date"
                className="form-control"
                name="dob"
                value={input.dob}
                onChange={handleChange}
              />
            </div>

            <div className="mt-3">
              <label className="form-label fw-semibold">Message</label>
              <textarea
                className="form-control"
                name="message"
                value={input.message}
                onChange={handleChange}
                placeholder="Write your message..."
                rows={3}
              />
            </div>

            <div className="mt-3">
              <label className="form-label me-3 fw-semibold">Gender:</label>
              {["male", "female"].map((g) => (
                <div className="form-check form-check-inline" key={g}>
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={input.gender === g}
                    onChange={handleChange}
                    className="form-check-input"
                  />
                  <label className="form-check-label text-capitalize">
                    {g}
                  </label>
                </div>
              ))}
            </div>

            <div className="form-check mt-3">
              <input
                type="checkbox"
                name="agree"
                checked={input.agree}
                onChange={handleChange}
                className="form-check-input"
                id="agreeCheck"
              />
              <label className="form-check-label" htmlFor="agreeCheck">
                Agree to Terms
              </label>
            </div>

            <div className="text-center mt-4">
              <button className="btn btn-success px-5 shadow-sm" onClick={handleSubmit}>
                {editId ? "Update" : "Add"}
              </button>
              {editId && (
                <button
                  className="btn btn-secondary ms-3 px-4 shadow-sm"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* TABLE */}
        {records.length > 0 && (
          <div className="card shadow-lg border-0 rounded-4 p-3">
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="table-dark">
                  <tr>
                    <th>Name</th>
                    <th>Message</th>
                    <th>Agree</th>
                    <th>Gender</th>
                    <th>Role</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>DOB</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((row) => (
                    <tr key={row._id} className="align-middle">
                      <td>{row.name || ""}</td>
                      <td>{row.message || ""}</td>
                      <td>{row.agree ? "✅" : "❌"}</td>
                      <td>{row.gender || ""}</td>
                      <td>{row.role || ""}</td>
                      <td>{row.age || ""}</td>
                      <td>{row.email || ""}</td>
                      <td>{row.dob || ""}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-2 shadow-sm"
                          onClick={() => handleEdit(row)}
                        >
                          Edit <FaEdit />
                        </button>
                        <button
                          className="btn btn-sm btn-danger shadow-sm"
                          onClick={() => handleDelete(row._id)}
                        >
                          Delete <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;