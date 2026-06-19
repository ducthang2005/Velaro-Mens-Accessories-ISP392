import { useEffect, useState } from "react";
import productService from "../../services/productService";
import ProductControls from "../../components/product/ProductControls";
import ProductGrid from "../../components/product/ProductGrid";
import AiAdvisorWidget from "../../components/ai/AiAdvisorWidget";
import AiChatBox from "../../components/ai/AiChatBox";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const products = await productService.getAll();
        setProducts(products);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filtered = products.filter(
    (p) =>
      p.status === "active" &&
      p.productName
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    console.log("Thêm vào giỏ:", product.productId);
  };
  return (

    <div className="bg-surface-variant text-on-surface font-body min-h-screen">
      <ProductControls
        search={search}
        setSearch={setSearch}

      />

      <main className="max-w-7xl mx-auto px-6 md:px-20 py-20">
        <ProductGrid
          products={filtered}
          loading={loading}
          onAddToCart={handleAddToCart}
        />
      </main>
      <AiChatBox />
    </div>

  );
}