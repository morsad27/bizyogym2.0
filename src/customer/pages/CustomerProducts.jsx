import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

import { db } from "../../firebase";
import "./CustomerProducts.css";

function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const productsQuery = query(
          collection(db, "products"),
          orderBy("createdAt", "desc"),
        );

        const snapshot = await getDocs(productsQuery);

        const productList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setProducts(productList);
      } catch (err) {
        console.error("Error loading products:", err);
        setError("Unable to load products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products.map((product) => product.category?.trim()).filter(Boolean),
      ),
    ];

    return ["All", ...uniqueCategories.sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-PH", {
      style: "currency",
      currency: "PHP",
    });
  };

  return (
    <div className="customer-products-page">
      {/* NAVIGATION */}
      <header className="customer-products-navbar">
        <Link to="/customer" className="customer-products-logo">
          BIZYO
          <span>FITNESS</span>
        </Link>

        <nav className="customer-products-nav-links">
          <Link to="/customer">Home</Link>
          <Link to="/customer#about">About Us</Link>
          <Link to="/customer#facilities">Facilities</Link>
          <Link to="/customer/products" className="active">
            Products
          </Link>
          <Link to="/customer#contact">Contact</Link>
        </nav>

        <div className="customer-products-nav-actions">
          <Link to="/customer/login" className="customer-products-login">
            Login
          </Link>

          <Link to="/customer/login" className="customer-products-join">
            Join Now
          </Link>
        </div>
      </header>

      {/* PAGE BANNER */}
      <section className="products-page-banner">
        <div className="products-banner-content">
          <p className="products-page-label">BIZYO FITNESS GYM STORE</p>

          <h1>
            OUR <span>PRODUCTS</span>
          </h1>

          <p>
            Explore our available fitness products and find what you need for
            your fitness journey.
          </p>

          <div className="products-breadcrumb">
            <Link to="/customer">Home</Link>
            <span>/</span>
            <span>Products</span>
          </div>
        </div>
      </section>

      {/* PRODUCT CATALOG */}
      <main className="customer-products-content">
        <div className="products-catalog-heading">
          <div>
            <p className="section-label">BIZYO COLLECTION</p>
            <h2>
              SHOP <span>PRODUCTS</span>
            </h2>
            <p>Browse our gym products and check their availability.</p>
          </div>

          <div className="products-total-count">
            <strong>{products.length}</strong>
            <span>PRODUCTS</span>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="products-filter-container">
          <div className="products-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="products-category-filter">
            <label htmlFor="customerCategory">Category:</label>

            <select
              id="customerCategory"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* PRODUCTS */}
        {loading ? (
          <div className="customer-products-message">
            <div className="products-loader"></div>
            <p>Loading products...</p>
          </div>
        ) : error ? (
          <div className="customer-products-message">
            <p className="products-error">{error}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="customer-products-message">
            <div className="empty-products-icon">⌕</div>

            <h3>No Products Found</h3>

            <p>
              {products.length === 0
                ? "There are currently no products available."
                : "Try changing your search or category filter."}
            </p>

            {(searchTerm || selectedCategory !== "All") && (
              <button
                className="clear-products-filter"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                }}
              >
                CLEAR FILTERS
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="customer-products-results">
              Showing <strong>{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </div>

            <div className="customer-products-grid">
              {filteredProducts.map((product) => {
                const isAvailable = Number(product.stock) > 0;

                return (
                  <article className="customer-product-card" key={product.id}>
                    <div className="customer-product-image">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                            event.currentTarget.nextElementSibling.style.display =
                              "flex";
                          }}
                        />
                      ) : null}

                      <div
                        className="customer-product-placeholder"
                        style={{
                          display: product.imageUrl ? "none" : "flex",
                        }}
                      >
                        <span>BIZYO</span>
                        <small>FITNESS PRODUCT</small>
                      </div>

                      <span className="customer-product-category">
                        {product.category || "Gym Product"}
                      </span>

                      <span
                        className={
                          isAvailable
                            ? "customer-stock-badge available"
                            : "customer-stock-badge unavailable"
                        }
                      >
                        {isAvailable ? "Available" : "Out of Stock"}
                      </span>
                    </div>

                    <div className="customer-product-details">
                      <h3>{product.name}</h3>

                      <p className="customer-product-description">
                        {product.description ||
                          "Quality product available at Bizyo Fitness Gym."}
                      </p>

                      <div className="customer-product-card-bottom">
                        <button
                          className="customer-view-details-btn"
                          onClick={() => setSelectedProduct(product)}
                        >
                          VIEW PRODUCT DETAILS →
                        </button>
                        <div>
                          <span className="customer-price-label">PRICE</span>

                          <strong className="customer-product-price">
                            {formatPrice(product.price)}
                          </strong>
                        </div>

                        <span className="customer-product-stock">
                          {isAvailable
                            ? `${product.stock} in stock`
                            : "Currently unavailable"}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>
      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div
          className="customer-product-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="customer-product-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="customer-modal-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
            >
              ×
            </button>

            <div className="customer-modal-image">
              {selectedProduct.imageUrl ? (
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="customer-modal-placeholder">
                  <span>BIZYO</span>
                  <small>FITNESS PRODUCT</small>
                </div>
              )}
            </div>

            <div className="customer-modal-details">
              <span className="customer-modal-category">
                {selectedProduct.category || "Gym Product"}
              </span>

              <h2>{selectedProduct.name}</h2>

              <p className="customer-modal-description">
                {selectedProduct.description ||
                  "Quality product available at Bizyo Fitness Gym."}
              </p>

              <div className="customer-modal-price">
                <span>PRODUCT PRICE</span>
                <strong>{formatPrice(selectedProduct.price)}</strong>
              </div>

              <div className="customer-modal-stock">
                <span>Availability</span>

                <strong
                  className={
                    Number(selectedProduct.stock) > 0
                      ? "modal-stock-available"
                      : "modal-stock-unavailable"
                  }
                >
                  {Number(selectedProduct.stock) > 0
                    ? `${selectedProduct.stock} available`
                    : "Out of Stock"}
                </strong>
              </div>

              <div className="customer-onsite-inquiry">
                <h3>Interested in this product?</h3>

                <p>
                  Visit Bizyo Fitness Gym and approach our staff to inquire
                  about this product and its availability.
                </p>

                <div className="onsite-inquiry-note">
                  <span>📍</span>
                  <span>
                    Available for onsite inquiry at Bizyo Fitness Gym.
                  </span>
                </div>

                <Link
                  to="/customer/login"
                  className="customer-onsite-btn"
                  onClick={() => setSelectedProduct(null)}
                >
                  LOGIN TO BUY →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="customer-products-footer">
        <div className="customer-products-footer-main">
          <div>
            <Link to="/customer" className="customer-products-logo">
              BIZYO
              <span>FITNESS</span>
            </Link>

            <p>Train with purpose. Build strength. Become better every day.</p>
          </div>

          <div className="customer-products-footer-links">
            <h3>QUICK LINKS</h3>
            <Link to="/customer">Home</Link>
            <Link to="/customer/products">Products</Link>
            <Link to="/customer/login">Customer Login</Link>
          </div>

          <div className="customer-products-footer-links">
            <h3>CONTACT</h3>
            <p>Visit Bizyo Fitness Gym for inquiries.</p>
          </div>
        </div>

        <div className="customer-products-footer-bottom">
          <p>
            © {new Date().getFullYear()} Bizyo Fitness Gym. All rights reserved.
          </p>

          <span>BUILT FOR STRENGTH. BUILT FOR YOU.</span>
        </div>
      </footer>
    </div>
  );
}

export default CustomerProducts;
