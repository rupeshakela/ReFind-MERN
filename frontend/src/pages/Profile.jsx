import Navbar from "../components/Navbar";
import { Link } from "../router";

export function Profile() {
  return (
    <>
      <Navbar />
      <main className="notice-card">
        <h3>Profile</h3>
        <p>The current backend profile route returns an EJS page, not profile JSON. A React profile view needs a backend API endpoint first.</p>
        <Link to="/">Back to products</Link>
      </main>
    </>
  );
}
