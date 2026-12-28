import { useEffect, useState } from "react";
import { Link, useNavigate } from "../router";
import { API_BASE_URL } from "../config";

function Navbar() {
  const [search, setSearch] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem("refind_logged_in") === "true");
  const navigate = useNavigate();

  // Session expire ho gaya ho to navbar bhi sahi state dikhaye
  useEffect(() => {
    fetch(`${API_BASE_URL}/auth/me`, { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.authenticated) localStorage.setItem("refind_logged_in", "true");
        else localStorage.removeItem("refind_logged_in");
        setIsLoggedIn(data.authenticated);
      })
      .catch(() => {});
  }, []);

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
