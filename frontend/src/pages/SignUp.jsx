import { useState } from "react";
import { Link, useNavigate } from "../router";
import Navbar from "../components/Navbar";
import Category from "../components/category";
import { API_BASE_URL } from "../config";
import { errorMessage } from "../api";

export function SignUp() {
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
      const response = await fetch(`${API_BASE_URL}/signin`, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        credentials: "include",
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Signup failed. Please try again."));
      localStorage.setItem("refind_logged_in", "true");
      navigate("/");
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <Category />
      <h3 className="page-title">Create Your Account</h3>
      <div className="signin_form">
        <form onSubmit={handleSubmit} className="needs-validation">
          <div className="mb-3">
            <label htmlFor="username" className="form-label">Username</label>
            <input type="text" className="form-control" id="username" name="username" required />
          </div>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input type="email" className="form-control" id="email" name="email" required />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input type="password" className="form-control" id="password" name="password" minLength="8" maxLength="72" required />
          </div>
          {error && <p className="page-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary mb-3" disabled={loading}>
            {loading ? "Creating account..." : "Sign up"}
          </button>
          <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </>
  );
}
