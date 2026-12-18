import { useState } from "react";
import { Link, useNavigate } from "../router";
import { API_BASE_URL } from "../config";

function Navbar() {
  const [search, setSearch] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("refind_logged_in") === "true");
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const value = search.trim();
    navigate(value ? `/prds?category=${encodeURIComponent(value)}` : "/");
  }

  async function handleLogout() {
    setLogoutError("");
    try {
      const response = await fetch(`${API_BASE_URL}/logout`, {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Logout failed. Please try again.");
      localStorage.removeItem("refind_logged_in");
      setIsLoggedIn(false);
      navigate("/");
    } catch (error) {
      setLogoutError(error.message || "Unable to logout.");
    }
  }

  return (
    <>
      <nav id="nav">
        <Link to="/" className="brand-link">
          <div className="nav-left">
            <img src="https://cdn-icons-png.flaticon.com/512/4017/4017735.png" alt="" />
            <strong>ReFind</strong>
          </div>
        </Link>

        <form className="nav-center" onSubmit={handleSearch}>
          <input
            type="search"
            className="form-control c1"
            placeholder="Search by category..."
            aria-label="Search products by category"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>

        <div className="nav-right">
          <Link to="/prds/new">
            <button type="button" className="r1">+ Sell an Item</button>
          </Link>
          <Link to="/profile" aria-label="Profile">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3682/3682281.png"
              alt="Profile"
              className="profile-icon"
            />
          </Link>
          {isLoggedIn ? (
            <button type="button" className="logout-link" onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link to="/login" className="nav-auth-link">Login</Link>
              <Link to="/signin" className="nav-auth-link">Sign up</Link>
            </>
          )}
        </div>
      </nav>
      {logoutError && <p className="nav-error" role="alert">{logoutError}</p>}
    </>
  );
}

export default Navbar;
