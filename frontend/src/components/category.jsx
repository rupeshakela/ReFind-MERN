import { Link } from "../router";

import { CATEGORIES } from "../categories";

const links = [{ value: "", label: "All" }, ...CATEGORIES];

export function Category() {
  return (
    <section className="category" aria-label="Product categories">
      {links.map(({ value, label }) => (
        <Link key={label} to={value ? `/prds?category=${value}` : "/"}>
          <button type="button" className="category-button">{label}</button>
        </Link>
      ))}
    </section>
  );
}

export default Category;
