import { useEffect, useState } from "react";
import { Link, useParams } from "../router";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../config";

export function Show() {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const { id } = useParams();

  useEffect(() => {
    const controller = new AbortController();
    async function loadProduct() {
      try {
        const response = await fetch(`${API_BASE_URL}/prds/${id}`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(await response.text());
        setProduct(await response.json());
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
      <h3 className="page-title">Product Details</h3>
      <main className="detail">
        <img src={product.image} alt={product.description || "Product"} />
        <div className="details_info">
          <p><strong>About Product: </strong>{product.description}</p>
          <p><strong>Price: </strong>₹{product.price}</p>
          <p><strong>Seller Name: </strong>{product.seller_name}</p>
          <p><strong>Category: </strong>{product.category}</p>
        </div>
      </main>
      {error && <p className="page-error">{error}</p>}
      {product.isOwner ? (
        <div className="change">
          <a href={`http://localhost:5173/prds/${product._id}/edit`}>
            <button className="btn btn-primary">Edit</button>
          </a>
          <form action={`http://localhost:8080/prds/${id}?_method=DELETE`} method="POST">
            <button className="btn btn-danger" type="submit">Delete</button>
          </form>
        </div>
      ) : (
        <div id="buy"><Link to="/buy"><button className="btn btn-success">Buy Now</button></Link></div>
      )}
    </>
  );
}
