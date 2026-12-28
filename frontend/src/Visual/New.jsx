import { useState, useEffect } from "react";
import { useNavigate } from "../router";
import Navbar from "../components/Navbar";
import Category from "../components/category";
import { useFormValidation } from "../components/formValidate.jsx";
import { API_BASE_URL } from "../config";
import { errorMessage } from "../api";
import { CATEGORIES } from "../categories";
import { MapContainer, TileLayer,Marker,Popup, useMapEvents ,useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css";

function LocationPicker({ setLocation, setSelectedAddress }) {
  useMapEvents({
    async click(event) {
      const latitude = event.latlng.lat;
      const longitude = event.latlng.lng;

      setLocation({ latitude, longitude });
      setSelectedAddress("Finding location name...");

      try {
        const params = new URLSearchParams({
          format: "jsonv2",
          lat: latitude,
          lon: longitude
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?${params}`
        );

        if (!response.ok) {
          throw new Error("Address lookup failed");
        }

        const data = await response.json();

        const address = data.address || {};

      const detailedAddress = [
        address.road,
        address.neighbourhood,
        address.suburb,
        address.village,
        address.town,
        address.city,
        address.county,
        address.state,
        address.postcode,
        address.country
      ].filter(Boolean);

      setSelectedAddress(
        detailedAddress.join(", ") ||
        data.display_name ||
        "Location name unavailable"
      );
      } catch {
        setSelectedAddress("Could not find location name.");
      }
    }
  });

  return null;
}
function MapController({ selectedPlace }) {
  const map = useMap();

  useEffect(() => {
    if (selectedPlace) {
      map.flyTo(
        [
          Number(selectedPlace.lat),
          Number(selectedPlace.lon)
        ],
        15
      );
    }
  }, [selectedPlace, map]);

  return null;
}
export function New() {
  const validation = useFormValidation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [location, setLocation] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [searching, setSearching] = useState(false);

  async function handleLocationSearch(event) {
  event.preventDefault();

  if (!searchQuery.trim()) return;

  setSearching(true);
  setError("");

  try {
      const params = new URLSearchParams({
        format: "jsonv2",
        q: searchQuery.trim(),
        limit: "5"
      });

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params}`
      );

      if (!response.ok) {
        throw new Error("Location search failed.");
      }

      const results = await response.json();
      setSearchResults(results);

      if (results.length === 0) {
        setError("No matching locations found. Try another search.");
      }
    } catch (err) {
      setError(err.message || "Location search failed.");
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    validation(event);
    const form = event.currentTarget;
    if (!form.checkValidity()) return;

    setSubmitting(true);
    setError("");
    try {
      if (!location) {
        throw new Error("Please select a pickup location on the map.");
      }

      const formData = new FormData(form);
      formData.append("latitude", location.latitude);
      formData.append("longitude", location.longitude);
      const response = await fetch(`${API_BASE_URL}/prds/new`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(await errorMessage(response, "Product add nahi ho paaya."));
      }
      const result = await response.json();
      navigate("/prds");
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
            {CATEGORIES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
          <div className="invalid-feedback">Please select a category.</div>
        </div>
                <div className="col-md-6">
          <label className="form-label">
            Pickup Available?
          </label>
          <select
            className="form-select"
            name="pickupAvailable"
            defaultValue="true"
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label">
            Seller Delivery Available?
          </label>
          <select
            className="form-select"
            name="deliveryAvailable"
            defaultValue="false"
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <div className="col-md-6">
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
            defaultValue="0"
          />
        </div>
        <div className="col-12">
          <label className="form-label">
            Select Pickup Location on Map
          </label>

          <p>Map par click karke apna pickup point select karo.</p>
          <div className="input-group mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Search village, city, district or state..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleLocationSearch}
                  disabled={searching}
                >
                  {searching ? "Searching..." : "Search"}
                </button>
          </div>

          {searchResults.map((place) => (
            <button
              key={place.place_id}
              type="button"
              className="btn btn-outline-secondary d-block w-100 text-start mb-2"
              onClick={() => {
                setSelectedPlace(place);
                setSearchResults([]);
                setLocation(null);
                setSelectedAddress("");
              }}
            >
              {place.display_name}
            </button>
          ))}


          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            style={{ height: "350px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController selectedPlace={selectedPlace} />

            <LocationPicker
              setLocation={setLocation}
              setSelectedAddress={setSelectedAddress}
            />

            {location && (
              <Marker
                position={[location.latitude, location.longitude]}
              >
                <Popup>
                  {selectedAddress || "Selected Pickup Point"}
                </Popup>
              </Marker>
            )}
          </MapContainer>
          {selectedAddress && (
            <p className="mt-2">
              <strong>Pickup Address:</strong> {selectedAddress}
            </p>
          )}

          {location && (
            <p className="mt-2">
              Selected: {location.latitude.toFixed(5)},{" "}
              {location.longitude.toFixed(5)}
            </p>
          )}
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
