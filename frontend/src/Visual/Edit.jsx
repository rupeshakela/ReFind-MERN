import { useEffect, useState } from "react";
import { useNavigate, useParams } from "../router";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../config";
import { errorMessage } from "../api";
import { CATEGORIES } from "../categories";

export function Edit() {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/prds/${id}/edit`, {
        method: "PATCH",
        body: new FormData(event.currentTarget),
        credentials: "include",
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Product update nahi ho paaya."));
      navigate("/prds");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadProduct() {
      try {
        const response = await fetch(`${API_BASE_URL}/prds/${id}`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(await errorMessage(response, "Unable to load product."));
        const data = await response.json();
        if (!data.isOwner) throw new Error("You are not authorized to edit this product.");
        setProduct(data);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Unable to load product.");
      }
    }
    loadProduct();
    return () => controller.abort();
  }, [id]);



  if (error && !product) return <><Navbar /><p className="page-error">{error}</p></>;
  if (!product) return <><Navbar /><p className="page-message">Loading product...</p></>;


  return (
    <>
      <Navbar />
      <h3 className="page-title">Edit Product</h3>
      <form
        onSubmit={handleSubmit}
        className="edit needs-validation"
      >
        <img src={product.image} alt="Current product" />
        <div className="col-12">
          <label htmlFor="image" className="form-label">Product Image</label>
          <input type="file" className="form-control" id="image" name="image" accept="image/*"/>
          <div className="invalid-feedback">Please select a product image.</div>
        </div>
        <div className="form-group">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea className="form-control" id="description" rows="3" name="description" defaultValue={product.description} maxLength={50} required />
        </div>
        <div className="form-group">
          <label htmlFor="price" className="form-label">Price (₹)</label>
          <input type="number" className="form-control" id="price" name="price" step="0.01" min="0.01" defaultValue={product.price} required />
        </div>
        <div className="form-group">
          <label htmlFor="category" className="form-label">Category</label>
          <div className="form-group">
            <label htmlFor="pickupAvailable" className="form-label">
              Pickup Available?
            </label>
            <select
              className="form-select"
              id="pickupAvailable"
              name="pickupAvailable"
              defaultValue={String(product.pickupAvailable ?? true)}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="deliveryAvailable" className="form-label">
              Seller Delivery Available?
            </label>
            <select
              className="form-select"
              id="deliveryAvailable"
              name="deliveryAvailable"
              defaultValue={String(product.deliveryAvailable ?? false)}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="deliveryRadius" className="form-label">
              Delivery Distance (KM)
            </label>
            <input
              type="number"
              className="form-control"
              id="deliveryRadius"
              name="deliveryRadius"
              min="0"
              step="1"
              defaultValue={product.deliveryRadius ?? 0}
            />
          </div>
          <select className="form-select" id="category" name="category" defaultValue={product.category} required>
            {!CATEGORIES.some((c) => c.value === product.category) && <option value={product.category}>{product.category}</option>}
            {CATEGORIES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {error && <p className="page-error">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Updating..." : "Update"}</button>
      </form>
    </>
  );
}
