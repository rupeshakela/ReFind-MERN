import { useState } from "react";
import { Link, useNavigate } from "../router";
import Navbar from "../components/Navbar";
import Category from "../components/category";
import { API_BASE_URL } from "../config";
import { errorMessage } from "../api";

export function Login() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        credentials: "include",
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Login failed. Please check your details."));
      localStorage.setItem("refind_logged_in", "true");
      navigate("/");
    } catch (err) {
      setError(err.message || "Login failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <Category />
      <h3 className="page-title">Welcome Back</h3>
      <div className="login">
        <form onSubmit={handleSubmit} className="login_form needs-validation">
          <div className="mb-3">
            <label htmlFor="username" className="form-label">Username</label>
            <input type="text" className="form-control" id="username" name="username" required />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input type="password" className="form-control" id="password" name="password" minLength="8" maxLength="72" required />
          </div>
          {error && <p className="page-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
          <p className="auth-switch">Don't have an account? <Link to="/signin">Sign up</Link></p>
        </form>
      </div>
    </>
  );
}
