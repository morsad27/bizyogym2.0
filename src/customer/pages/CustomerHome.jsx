
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";

import { db } from "../../firebase";
import "./CustomerHome.css";

function CustomerHome() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const productsQuery = query(
          collection(db, "products"),
          orderBy("createdAt", "desc"),
          limit(4)
        );

        const snapshot = await getDocs(productsQuery);

        const products = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setFeaturedProducts(products);
      } catch (error) {
        console.error("Error fetching featured products:", error);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-PH", {
      style: "currency",
      currency: "PHP",
    });
  };

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="customer-home">
      {/* NAVIGATION */}
      <header className="customer-navbar">
        <Link to="/customer" className="customer-logo">
          BIZYO<span>FITNESS</span>
        </Link>

        <nav className="customer-nav-links">
          <Link to="/customer" className="active">
            Home
          </Link>

          <a href="#about">About Us</a>

          <a href="#facilities">Facilities</a>

          <Link to="/customer/products">Products</Link>

          <a href="#contact">Contact</a>
        </nav>

        <div className="customer-nav-actions">
          <Link to="/customer/login" className="customer-login-btn">
            Login
          </Link>

          <Link to="/customer/login" className="customer-join-btn">
            Join Now
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="customer-hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <p className="hero-label">
            WELCOME TO BIZYO FITNESS GYM
          </p>

          <h1>
            BUILD YOUR
            <br />
            <span>STRONGER</span>
            <br />
            SELF.
          </h1>

          <p className="hero-description">
            Your fitness journey starts here. Train harder, become
            stronger, and achieve your goals with a community that
            motivates you every step of the way.
          </p>

          <div className="hero-buttons">
            <Link to="/customer/login" className="hero-primary-btn">
              GET STARTED <span>→</span>
            </Link>

            <button
              className="hero-secondary-btn"
              onClick={() => scrollToSection("about")}
            >
              EXPLORE GYM
            </button>
          </div>

          <div className="hero-bottom-text">
            <span>TRAIN WITH PURPOSE.</span>
            <span>LIVE WITH STRENGTH.</span>
          </div>
        </div>

        <div className="hero-side-text">
          FITNESS • STRENGTH • DISCIPLINE
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="customer-highlights" id="facilities">
        <div className="highlight-item">
          <div className="highlight-icon">🏋️</div>
          <div>
            <h3>Quality Equipment</h3>
            <p>Equipment to support your workout goals.</p>
          </div>
        </div>

        <div className="highlight-item">
          <div className="highlight-icon">💪</div>
          <div>
            <h3>Strength Training</h3>
            <p>Build strength and improve your performance.</p>
          </div>
        </div>

        <div className="highlight-item">
          <div className="highlight-icon">🔥</div>
          <div>
            <h3>Fitness Community</h3>
            <p>Stay motivated and keep pushing forward.</p>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="customer-about" id="about">
        <div className="about-image-area">
          <div className="about-image-placeholder">
            <span>BIZYO</span>
            <p>STRONGER EVERY DAY</p>
          </div>

          <div className="about-image-caption">
            <strong>YOUR FITNESS.</strong>
            <span>YOUR JOURNEY.</span>
          </div>
        </div>

        <div className="about-content">
          <p className="section-label">ABOUT BIZYO FITNESS</p>

          <h2>
            MORE THAN A GYM.
            <br />
            <span>A LIFESTYLE.</span>
          </h2>

          <p>
            At Bizyo Fitness Gym, we believe that fitness is more
            than just lifting weights. It is about building
            discipline, developing confidence, and becoming a
            stronger version of yourself.
          </p>

          <p>
            Whether you are starting your fitness journey or
            working toward your next goal, Bizyo is here to help
            you keep moving forward.
          </p>

          <Link to="/customer/login" className="about-button">
            START YOUR JOURNEY →
          </Link>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="customer-featured" id="products">
        <div className="featured-heading">
          <div>
            <p className="section-label">BIZYO FITNESS STORE</p>
            <h2>
              FEATURED <span>PRODUCTS</span>
            </h2>
            <p className="featured-subtitle">
              Check out some of the products available at our gym.
            </p>
          </div>

          <Link to="/customer/products" className="view-all-btn">
            VIEW ALL PRODUCTS →
          </Link>
        </div>

        {loadingProducts ? (
          <div className="products-message">
            Loading products...
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="products-message">
            No products available at the moment.
          </div>
        ) : (
          <div className="featured-products-grid">
            {featuredProducts.map((product) => (
              <div className="featured-product-card" key={product.id}>
                <div className="featured-product-image">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                    />
                  ) : (
                    <div className="product-no-image">
                      <span>BIZYO</span>
                      <small>FITNESS PRODUCT</small>
                    </div>
                  )}

                  <span className="product-category">
                    {product.category || "Gym Product"}
                  </span>
                </div>

                <div className="featured-product-info">
                  <h3>{product.name}</h3>

                  <p>
                    {product.description ||
                      "Available at Bizyo Fitness Gym."}
                  </p>

                  <div className="featured-product-bottom">
                    <strong>{formatPrice(product.price)}</strong>

                    <span
                      className={
                        Number(product.stock) > 0
                          ? "product-available"
                          : "product-unavailable"
                      }
                    >
                      {Number(product.stock) > 0
                        ? "Available"
                        : "Out of Stock"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CALL TO ACTION */}
      <section className="customer-cta">
        <div>
          <p className="section-label">YOUR NEXT CHAPTER STARTS HERE</p>

          <h2>
            READY TO GET
            <span> STRONGER?</span>
          </h2>

          <p>
            Take the first step toward a stronger, healthier you.
            Start your fitness journey with Bizyo today.
          </p>

          <Link to="/customer/login" className="cta-button">
            JOIN BIZYO TODAY →
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="customer-footer" id="contact">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/customer" className="customer-logo">
              BIZYO<span>FITNESS</span>
            </Link>

            <p>
              Train with purpose. Build strength. Become better
              every day.
            </p>
          </div>

          <div className="footer-links">
            <h3>QUICK LINKS</h3>
            <Link to="/customer">Home</Link>
            <Link to="/customer/products">Products</Link>
            <Link to="/customer/login">Customer Login</Link>
          </div>

          <div className="footer-links">
            <h3>CONTACT</h3>
            <p>Visit Bizyo Fitness Gym</p>
            <p>For inquiries, please visit or contact our gym.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Bizyo Fitness Gym.
            All rights reserved.
          </p>

          <span>BUILT FOR STRENGTH. BUILT FOR YOU.</span>
        </div>
      </footer>
    </div>
  );
}

export default CustomerHome;
