
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import "./Products.css";

const initialForm = {
  name: "",
  description: "",
  category: "",
  customCategory: "",
  price: "",
  stock: "",
  imageUrl: "",
};

function Products() {
  const { isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const [stockValues, setStockValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // FETCH PRODUCTS
  // =========================================

  useEffect(() => {
    const productsQuery = query(
      collection(db, "products"),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const productData = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setProducts(productData);
        setLoading(false);
      },
      (error) => {
        console.error("Products fetch error:", error);
        setError(
          "Unable to load products. Check your Firestore permissions.",
        );
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  // =========================================
  // DYNAMIC CATEGORIES
  // =========================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category?.trim())
          .filter(Boolean),
      ),
    ];

    return uniqueCategories.sort((a, b) =>
      a.localeCompare(b),
    );
  }, [products]);

  // =========================================
  // FILTER PRODUCTS
  // =========================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.category?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  // =========================================
  // PRODUCT STATUS
  // =========================================

  const getProductStatus = (stock) => {
    if (Number(stock) <= 0) return "Out of Stock";
    if (Number(stock) <= 5) return "Low Stock";
    return "Available";
  };

  // =========================================
  // OPEN ADD MODAL
  // =========================================

  const openAddModal = () => {
    setEditingProduct(null);

    setFormData({
      ...initialForm,
      category: categories[0] || "",
    });

    setError("");
    setShowModal(true);
  };

  // =========================================
  // OPEN EDIT MODAL
  // =========================================

  const openEditModal = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      customCategory: "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      imageUrl: product.imageUrl || "",
    });

    setError("");
    setShowModal(true);
  };

  // =========================================
  // FORM INPUT
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================
  // SAVE PRODUCT - ADMIN ONLY
  // =========================================

  const handleSaveProduct = async (e) => {
    e.preventDefault();

    if (!isAdmin) return;

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    const selectedCategory =
      formData.category === "Others"
        ? formData.customCategory.trim()
        : formData.category.trim();

    if (
      !formData.name.trim() ||
      !selectedCategory ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError(
        "Stock must be a whole number and cannot be negative.",
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: selectedCategory,
        price,
        stock,
        imageUrl: formData.imageUrl.trim(),
        updatedAt: serverTimestamp(),
      };

      if (editingProduct) {
        await updateDoc(
          doc(db, "products", editingProduct.id),
          productData,
        );
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });
      }

      setShowModal(false);
      setEditingProduct(null);
      setFormData(initialForm);
    } catch (error) {
      console.error("Save product error:", error);
      setError("Unable to save product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // DELETE PRODUCT - ADMIN ONLY
  // =========================================

  const handleDeleteProduct = async (product) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`,
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "products", product.id));
    } catch (error) {
      console.error("Delete product error:", error);
      alert("Unable to delete product.");
    }
  };

  // =========================================
  // UPDATE STOCK - ADMIN AND STAFF
  // =========================================

  const handleStockChange = (productId, value) => {
    setStockValues((previous) => ({
      ...previous,
      [productId]: value,
    }));
  };

  const handleUpdateStock = async (product) => {
    const newStock = Number(stockValues[product.id]);

    if (
      stockValues[product.id] === undefined ||
      stockValues[product.id] === ""
    ) {
      alert("Please enter a stock quantity.");
      return;
    }

    if (!Number.isInteger(newStock) || newStock < 0) {
      alert(
        "Stock must be a whole number and cannot be negative.",
      );
      return;
    }

    try {
      setSaving(true);

      await updateDoc(doc(db, "products", product.id), {
        stock: newStock,
        updatedAt: serverTimestamp(),
      });

      setStockValues((previous) => {
        const updated = { ...previous };
        delete updated[product.id];
        return updated;
      });
    } catch (error) {
      console.error("Update stock error:", error);
      alert("Unable to update product stock.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // SUMMARY
  // =========================================

  const totalProducts = products.length;

  const availableProducts = products.filter(
    (product) => Number(product.stock) > 0,
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5,
  ).length;

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) <= 0,
  ).length;

  // =========================================
  // UI
  // =========================================

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h1>Product Management</h1>
          <p>Manage your gym products and inventory.</p>
        </div>

        {isAdmin && (
          <button
            className="add-product-btn"
            onClick={openAddModal}
          >
            + Add Product
          </button>
        )}
      </div>

      {/* SUMMARY CARDS */}

      <div className="product-summary">
        <div className="product-summary-card">
          <span>Total Products</span>
          <h2>{totalProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Available</span>
          <h2 className="text-green">{availableProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Low Stock</span>
          <h2 className="text-orange">{lowStockProducts}</h2>
        </div>

        <div className="product-summary-card">
          <span>Out of Stock</span>
          <h2 className="text-red">{outOfStockProducts}</h2>
        </div>
      </div>

      {/* SEARCH AND FILTER */}

      <div className="products-toolbar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="All">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* PRODUCTS TABLE */}

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty-products">
                  Loading products...
                </td>
              </tr>
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-products">
                  No products found.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const status = getProductStatus(product.stock);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-info">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="product-image"
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            📦
                          </div>
                        )}

                        <div>
                          <strong>{product.name}</strong>
                          <small>
                            {product.description || "No description"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ₱
                      {Number(product.price || 0).toLocaleString(
                        "en-PH",
                        {
                          minimumFractionDigits: 2,
                        },
                      )}
                    </td>

                    <td>
                      {isAdmin ? (
                        product.stock
                      ) : (
                        <div className="staff-stock-control">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={
                              stockValues[product.id] ??
                              product.stock ??
                              0
                            }
                            onChange={(e) =>
                              handleStockChange(
                                product.id,
                                e.target.value,
                              )
                            }
                          />

                          <button
                            onClick={() =>
                              handleUpdateStock(product)
                            }
                            disabled={
                              saving ||
                              stockValues[product.id] === undefined ||
                              Number(stockValues[product.id]) ===
                                Number(product.stock)
                            }
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </td>

                    <td>
                      <span
                        className={`product-status ${
                          status === "Available"
                            ? "available"
                            : status === "Low Stock"
                              ? "low-stock"
                              : "out-of-stock"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    <td>
                      {isAdmin ? (
                        <div className="product-actions">
                          <button
                            className="edit-product-btn"
                            onClick={() =>
                              openEditModal(product)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-product-btn"
                            onClick={() =>
                              handleDeleteProduct(product)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span className="staff-access-label">
                          Stock access
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}

      {showModal && isAdmin && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-header">
              <h2>
                {editingProduct
                  ? "Edit Product"
                  : "Add New Product"}
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="product-form-group">
                <label>Product Name *</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="product-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter product description"
                  rows="3"
                />
              </div>

              <div className="product-form-group">
                <label>Product Image URL</label>
                <input
                  name="imageUrl"
                  type="url"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/product.jpg"
                />
              </div>

              {formData.imageUrl && (
                <div className="product-image-preview">
                  <img
                    src={formData.imageUrl}
                    alt="Product preview"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={(e) => {
                      e.currentTarget.style.display = "block";
                    }}
                  />
                </div>
              )}

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Select Category
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category}
                        value={category}
                      >
                        {category}
                      </option>
                    ))}

                    <option value="Others">Others</option>
                  </select>

                  {formData.category === "Others" && (
                    <input
                      type="text"
                      name="customCategory"
                      value={formData.customCategory}
                      onChange={handleChange}
                      placeholder="Enter new category"
                      maxLength="50"
                      required
                      style={{ marginTop: "10px" }}
                    />
                  )}
                </div>

                <div className="product-form-group">
                  <label>Price (₱) *</label>

                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="product-form-group">
                <label>Available Stock *</label>

                <input
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="Enter quantity"
                  required
                />
              </div>

              {error && (
                <p className="product-form-error">
                  {error}
                </p>
              )}

              <div className="product-modal-actions">
                <button
                  type="button"
                  className="cancel-product-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
