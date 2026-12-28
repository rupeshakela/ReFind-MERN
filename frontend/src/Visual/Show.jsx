import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "../router";
import Navbar from "../components/Navbar";
import { API_BASE_URL } from "../config";
import { errorMessage } from "../api";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export function Show() {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm("Delete this product?")) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/prds/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error(await errorMessage(response, "Product delete nahi ho paaya."));
      navigate("/");
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setDeleting(false);
    }
  }

  // async function handleBuy() {
  //   setBuying(true);
  //   setError("");

  //   try {
  //     const response = await fetch(`${API_BASE_URL}/pay/${id}`, {
  //       method: "POST",
  //       credentials: "include",
  //     });

  //     const data = await response.json();

  //     if (!response.ok) {
  //       throw new Error(data.message || "Unable to create payment order");
  //     }

  //     console.log("Razorpay Order:", data);
  //     alert("Payment order created successfully!");
  //   } catch (err) {
  //     setError(err.message || "Payment failed");
  //   } finally {
  //     setBuying(false);
  //   }
  // }
  

  function handleBuy() {
    alert(
      "Payment is temporarily unavailable because the Razorpay Key ID and Key Secret have not been configured by the project owner. Therefore, the payment process cannot proceed."
    );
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
      {product.location &&
            Number.isFinite(product.location.latitude) &&
            Number.isFinite(product.location.longitude) ? (
            <section style={{ margin: "20px auto", maxWidth: "900px", padding: "0 16px" }}>
              <h3>Seller's Approximate Location</h3>
              <MapContainer
                center={[
                  Number(product.location.latitude.toFixed(2)),
                  Number(product.location.longitude.toFixed(2))
                ]}
                zoom={12}
                scrollWheelZoom={false}
                style={{ height: "350px", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Marker
                  position={[
                    Number(product.location.latitude.toFixed(2)),
                    Number(product.location.longitude.toFixed(2))
                  ]}
                >
                  <Popup>Approximate seller area</Popup>
                </Marker>
                {product.deliveryAvailable && product.deliveryRadius > 0 && (
                  <Circle
                    center={[
                      Number(product.location.latitude.toFixed(2)),
                      Number(product.location.longitude.toFixed(2))
                    ]}
                    radius={product.deliveryRadius * 1000}
                    pathOptions={{
                      color: "blue",
                      fillColor: "blue",
                      fillOpacity: 0.15
                    }}
                  />
                )}
              </MapContainer>
            </section>
          ) : (
            <p>Location not available for this product.</p>
          )
      }
      {product.isOwner ? (
        <div className="change">
          <Link to={`/prds/${product._id}/edit`}>
            <button type="button" className="btn btn-primary">Edit</button>
          </Link>
          <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      ) : (
        <div id="buy">
          {/* <button className="btn btn-success" onClick={handleBuy} disabled={buying}>
            {buying?"Processing...":"Buy Now"}
          </button> */}
          <button className="btn btn-success" onClick=        {handleBuy}>
              Buy Now
          </button>
        </div>
      )}
    </>
  );
}
