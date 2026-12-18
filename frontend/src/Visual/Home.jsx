import { useEffect, useState } from "react";
import { Link, useSearchParams } from "../router";
import Navbar from "../components/Navbar";
import Category from "../components/category";
import { API_BASE_URL } from "../config";
import "../public/style.css";

export function Home() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";

  useEffect(() => {
    const controller = new AbortController();
    async function fetchProducts() {
      setLoading(true);
      setError("");
      try {
        const query = category ? `?category=${encodeURIComponent(category)}` : "";
        const response = await fetch(`${API_BASE_URL}/prds${query}`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Products load nahi ho paaye.");
        const data = await response.json();
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Something went wrong.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchProducts();
    return () => controller.abort();
  }, [category]);

  return (
    <>
      <Navbar />
      <Category />
      <main id="main">
        {loading && <p className="page-message">Loading products...</p>}
        {error && <p className="page-error" role="alert">{error}</p>}
        {!loading && !error && results.length === 0 && (
          <p className="page-message">No products found. Be the first to sell an item!</p>
        )}
        {results.map((product) => (
          <Link to={`/prds/${product._id}`} key={product._id} className="product-link">
            <article className="product-card">
              <img src={product.image} alt={product.description || "Product"} />
              <div className="icard">
                <h6>{product.description}</h6>
                <h6>₹{product.price}</h6>
                <p>{product.seller_name}</p>
              </div>
            </article>
          </Link>
        ))}
      </main>
    </>
  );
}
