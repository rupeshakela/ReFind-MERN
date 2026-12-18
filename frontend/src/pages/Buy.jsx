import Navbar from "../components/Navbar";
import { Link } from "../router";

export function Buy() {
  return (
    <>
      <Navbar />
      <main className="notice-card">
        <h3>Buying</h3>
        <p>Buying/checkout is not implemented in the current backend yet.</p>
        <Link to="/">Continue browsing products</Link>
      </main>
    </>
  );
}
