import { Link } from "../router";

const categories = ["All", "Games", "Shoes", "Jackets", "Accessories", "Bags"," mens-shirts","beauty"];
const categoryValues = ["", "games", "shoes", "jacket", "accessories", "bag"," mens-shirts","beauty"];

export function Category() {
  return (
    <section className="category" aria-label="Product categories">
      {categories.map((label, index) => (
        <Link
          key={label}
          to={categoryValues[index] ? `/prds?category=${categoryValues[index]}` : "/"}
        >
          <button type="button" className="category-button">{label}</button>
        </Link>
      ))}
    </section>
  );
}

export default Category;
