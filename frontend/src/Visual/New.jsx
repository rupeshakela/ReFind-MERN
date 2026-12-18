import { useState } from "react";
import { useNavigate } from "../router";
import Navbar from "../components/Navbar";
import Category from "../components/category";
import { useFormValidation } from "../components/formValidate.jsx";
import { API_BASE_URL } from "../config";

export function New() {
  const validation = useFormValidation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    validation(event);
    const form = event.currentTarget;
    if (!form.checkValidity()) return;

    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/prds/new`, {
        method: "POST",
        body: new FormData(form),
        credentials: "include",
      });
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Product add nahi ho paaya. Login required ho sakta hai.");
      }
      const result = await response.json();
      navigate(result.product?._id ? `/prds/${result.product._id}` : "/");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <Category />
      <h3 className="page-title">Sell Your Item</h3>
      <form onSubmit={handleSubmit} className="row g-3 needs-validation new_form" noValidate>
        <div className="col-12">
          <label htmlFor="image" className="form-label">Product Image</label>
          <input type="file" className="form-control" id="image" name="image" accept="image/*" required />
          <div className="invalid-feedback">Please select a product image.</div>
        </div>
        <div className="col-12">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea className="form-control" id="description" rows="3" maxLength={50} name="description" required />
          <div className="invalid-feedback">Please enter a description.</div>
        </div>
        <div className="col-md-6">
          <label htmlFor="price" className="form-label">Price (₹)</label>
          <input type="number" className="form-control" id="price" name="price" step="0.01" min="0.01" required />
          <div className="invalid-feedback">Please enter a valid price.</div>
        </div>
        <div className="col-md-6">
          <label htmlFor="category" className="form-label">Product Category</label>
          <select className="form-select" id="category" name="category" defaultValue="" required>
            <option value="" disabled>Select Category</option>
            <option value="games">Games</option>
            <option value="shoes">Shoes</option>
            <option value="jacket">Jackets</option>
            <option value="accessories">Accessories</option>
            <option value="bag">Bags</option>
          </select>
          <div className="invalid-feedback">Please select a category.</div>
        </div>
        {error && <p className="page-error" role="alert">{error}</p>}
        <div className="col-12 fbtn">
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add Item"}
          </button>
        </div>
      </form>
    </>
  );
}
