import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);

  const [updateProduct, setUpdateProduct] = useState({
    id: null,
    name: "",
    desc: "",
    brand: "",
    price: "",
    category: "",
    releasedate: "",
    available: false,
    quantity: "",
  });

  // =========================
  // FETCH PRODUCT
  // =========================

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8081/api/products/${id}`
        );

        const productData = response.data;

        setProduct(productData);

        setUpdateProduct({
          id: productData.id,
          name: productData.name || "",
          desc: productData.desc || "",
          brand: productData.brand || "",
          price: productData.price || "",
          category: productData.category || "",
          releasedate: formatDateForInput(productData.releasedate),
          available: productData.available || false,
          quantity: productData.quantity || "",
        });

        // Fetch existing image
        if (productData.imageName) {
          const responseImage = await axios.get(
            `http://localhost:8081/api/products/${id}/image`,
            {
              responseType: "blob",
            }
          );

          const imageFile = new File(
            [responseImage.data],
            productData.imageName,
            {
              type: responseImage.data.type,
            }
          );

          setImage(imageFile);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    fetchProduct();
  }, [id]);

  // =========================
  // FORMAT DATE
  // =========================

  const formatDateForInput = (date) => {
    if (!date) return "";

    // Assuming backend sends date as "dd-MM-yyyy"
    const parts = date.split("-");
    if (parts.length === 3) {
      const [day, month, year] = parts;
      // return yyyy-MM-dd for input type="date"
      return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }

    // Fallback if backend sends ISO or another format
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // =========================
  // HANDLE TEXT INPUT
  // =========================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setUpdateProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // HANDLE CHECKBOX
  // =========================

  const handleAvailableChange = (e) => {
    setUpdateProduct((prev) => ({
      ...prev,
      available: e.target.checked,
    }));
  };

  // =========================
  // HANDLE IMAGE
  // =========================

  const handleImageChange = (e) => {
    const selectedImage = e.target.files[0];

    if (selectedImage) {
      setImage(selectedImage);
    }
  };

  // =========================
  // SUBMIT UPDATE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      // Convert date from yyyy-MM-dd to dd-MM-yyyy
      let formattedDate = "";

      if (updateProduct.releasedate) {
        const [year, month, day] = updateProduct.releasedate.split("-");

        formattedDate = `${day}-${month}-${year}`;
      }

      const productData = {
        id: updateProduct.id,
        name: updateProduct.name,
        desc: updateProduct.desc,
        brand: updateProduct.brand,
        price: updateProduct.price,
        category: updateProduct.category,
        releasedate: formattedDate,
        available: updateProduct.available,
        quantity: updateProduct.quantity,
      };

      console.log("Product being sent:", productData);
      console.log("Image being sent:", image);

      // Add image
      if (image) {
        formData.append("imageFile", image);
      }

      // Add product JSON
      formData.append(
        "product",
        new Blob([JSON.stringify(productData)], {
          type: "application/json",
        })
      );

      // PUT request
      const response = await axios.put(
        `http://localhost:8081/api/products/${id}`,
        formData
      );

      console.log("Product updated successfully:", response.data);

      alert("Product updated successfully!");

      // Go back to product page
      navigate(`/product/${id}`);
    } catch (error) {
      console.error("Error updating product:", error);

      if (error.response) {
        console.error("Backend response:", error.response.data);
        console.error("Status:", error.response.status);
      }

      alert("Failed to update product. Please try again.");
    }
  };

  // =========================
  // LOADING
  // =========================

  if (!product) {
    return (
      <h2
        className="text-center"
        style={{ padding: "10rem" }}
      >
        Loading...
      </h2>
    );
  }

  // =========================
  // UI
  // =========================

  return (
    <div className="update-product-container">
      <div
        className="center-container"
        style={{ marginTop: "7rem" }}
      >
        <h1>Update Product</h1>

        <form
          className="row g-3 pt-1"
          onSubmit={handleSubmit}
        >
          {/* NAME */}

          <div className="col-md-6">
            <label className="form-label">
              <h6>Name</h6>
            </label>

            <input
              type="text"
              className="form-control"
              value={updateProduct.name}
              onChange={handleChange}
              name="name"
            />
          </div>

          {/* BRAND */}

          <div className="col-md-6">
            <label className="form-label">
              <h6>Brand</h6>
            </label>

            <input
              type="text"
              name="brand"
              className="form-control"
              value={updateProduct.brand}
              onChange={handleChange}
            />
          </div>

          {/* DESCRIPTION */}

          <div className="col-12">
            <label className="form-label">
              <h6>Description</h6>
            </label>

            <input
              type="text"
              className="form-control"
              name="desc"
              value={updateProduct.desc}
              onChange={handleChange}
            />
          </div>

          {/* PRICE */}

          <div className="col-md-5">
            <label className="form-label">
              <h6>Price</h6>
            </label>

            <input
              type="number"
              className="form-control"
              name="price"
              value={updateProduct.price}
              onChange={handleChange}
            />
          </div>

          {/* CATEGORY */}

          <div className="col-md-6">
            <label className="form-label">
              <h6>Category</h6>
            </label>

            <select
              className="form-select"
              value={updateProduct.category}
              onChange={handleChange}
              name="category"
            >
              <option value="">Select category</option>

              <option value="Laptop">
                Laptop
              </option>

              <option value="Headphone">
                Headphone
              </option>

              <option value="Mobile">
                Mobile
              </option>

              <option value="Electronics">
                Electronics
              </option>

              <option value="Toys">
                Toys
              </option>

              <option value="Fashion">
                Fashion
              </option>
            </select>
          </div>

          {/* QUANTITY */}

          <div className="col-md-4">
            <label className="form-label">
              <h6>Stock Quantity</h6>
            </label>

            <input
              type="number"
              className="form-control"
              name="quantity"
              value={updateProduct.quantity}
              onChange={handleChange}
            />
          </div>

          {/* RELEASE DATE */}

          <div className="col-md-4">
            <label className="form-label">
              <h6>Release Date</h6>
            </label>

            <input
              type="date"
              className="form-control"
              name="releasedate"
              value={updateProduct.releasedate}
              onChange={handleChange}
            />
          </div>

          {/* IMAGE */}

          <div className="col-md-8">
            <label className="form-label">
              <h6>Image</h6>
            </label>

            {image && (
              <img
                src={URL.createObjectURL(image)}
                alt={product.imageName}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover",
                  padding: "5px",
                  marginBottom: "10px",
                }}
              />
            )}

            <input
              className="form-control"
              type="file"
              onChange={handleImageChange}
              name="imageFile"
            />
          </div>

          {/* AVAILABLE */}

          <div className="col-12">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                name="available"
                id="gridCheck"
                checked={updateProduct.available}
                onChange={handleAvailableChange}
              />

              <label className="form-check-label">
                Product Available
              </label>
            </div>
          </div>

          {/* SUBMIT */}

          <div className="col-12">
            <button
              type="submit"
              className="btn btn-primary"
            >
              Update Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProduct;
