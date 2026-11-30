import React, { useContext, useState, useEffect } from "react";
import AppContext from "../Context/Context";
import axios from "axios";
import CheckoutPopup from "./CheckoutPopup";
import { Button } from "react-bootstrap";

const Cart = () => {
  const { cart, removeFromCart, clearCart } = useContext(AppContext);

  const [cartItems, setCartItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchImagesAndUpdateCart = async () => {
      console.log("Cart:", cart);

      try {
        const response = await axios.get(
          "http://localhost:8081/api/products"
        );

        const backendProducts = response.data;

        const updatedCartItems = cart
          .filter((item) =>
            backendProducts.some(
              (product) => product.id === item.id
            )
          )
          .map((item) => {
            const backendProduct = backendProducts.find(
              (product) => product.id === item.id
            );

            return {
              ...item,

              // Stock available in database
              stockQuantity: backendProduct.quantity,

              // Quantity customer wants to buy
              cartQuantity: item.cartQuantity || 1,
            };
          });

        const cartItemsWithImages = await Promise.all(
          updatedCartItems.map(async (item) => {
            try {
              const response = await axios.get(
                `http://localhost:8081/api/products/${item.id}/image`,
                {
                  responseType: "blob",
                }
              );

              const imageUrl = URL.createObjectURL(
                response.data
              );

              return {
                ...item,
                imageUrl,
                imageBlob: response.data,
              };
            } catch (error) {
              console.error(
                "Error fetching image:",
                error
              );

              return {
                ...item,
                imageUrl: "",
              };
            }
          })
        );

        setCartItems(cartItemsWithImages);
      } catch (error) {
        console.error(
          "Error fetching product data:",
          error
        );
      }
    };

    if (cart.length > 0) {
      fetchImagesAndUpdateCart();
    } else {
      setCartItems([]);
    }
  }, [cart]);

  // Calculate total price
  useEffect(() => {
    const total = cartItems.reduce(
      (acc, item) =>
        acc + Number(item.price) * item.cartQuantity,
      0
    );

    setTotalPrice(total);
  }, [cartItems]);

  // Increase cart quantity
  const handleIncreaseQuantity = (itemId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          if (item.cartQuantity < item.stockQuantity) {
            return {
              ...item,
              cartQuantity: item.cartQuantity + 1,
            };
          } else {
            alert(
              `Only ${item.stockQuantity} items available in stock`
            );
          }
        }

        return item;
      })
    );
  };

  // Decrease cart quantity
  const handleDecreaseQuantity = (itemId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          return {
            ...item,
            cartQuantity: Math.max(
              item.cartQuantity - 1,
              1
            ),
          };
        }

        return item;
      })
    );
  };

  // Remove item
  const handleRemoveFromCart = (itemId) => {
    removeFromCart(itemId);

    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== itemId)
    );
  };

  // Checkout
  const handleCheckout = async () => {
    try {
      for (const item of cartItems) {
        /*
          Example:

          Stock = 12
          Cart quantity = 3

          Remaining stock = 12 - 3 = 9
        */

        const updatedStockQuantity =
          item.stockQuantity - item.cartQuantity;

        const updatedProductData = {
          id: item.id,
          name: item.name,
          desc: item.desc,
          brand: item.brand,
          price: item.price,
          category: item.category,
          releasedate: item.releasedate,
          available:
            updatedStockQuantity > 0,
          quantity: updatedStockQuantity,
          imageName: item.imageName,
          imageType: item.imageType,
        };

        console.log(
          "Updated product:",
          updatedProductData
        );

        const cartProduct = new FormData();

        /*
          Only append product JSON here.

          If your PUT endpoint requires imageFile,
          you'll need to send the actual image file separately.
        */
        cartProduct.append(
          "product",
          new Blob(
            [JSON.stringify(updatedProductData)],
            {
              type: "application/json",
            }
          )
        );

        if (item.imageBlob) {
          cartProduct.append(
            "imageFile",
            new File([item.imageBlob], item.imageName || "image.jpg", {
              type: item.imageType || "image/jpeg",
            })
          );
        }

        await axios.put(
          `http://localhost:8081/api/products/${item.id}`,
          cartProduct
        );

        console.log(
          `Product ${item.id} stock updated`
        );
      }

      // Empty cart after successful checkout
      clearCart();
      setCartItems([]);
      setShowModal(false);

      alert("Order placed successfully!");
    } catch (error) {
      console.error(
        "Error during checkout:",
        error
      );

      alert(
        "Checkout failed. Please try again."
      );
    }
  };

  return (
    <div className="cart-container">
      <div className="shopping-cart">

        <div className="title">
          Shopping Bag
        </div>

        {cartItems.length === 0 ? (
          <div
            className="empty"
            style={{
              textAlign: "left",
              padding: "2rem",
            }}
          >
            <h4>Your cart is empty</h4>
          </div>
        ) : (
          <>
            {cartItems.map((item) => (
              <li
                key={item.id}
                className="cart-item"
              >
                <div
                  className="item"
                  style={{
                    display: "flex",
                    alignContent: "center",
                  }}
                >

                  {/* IMAGE */}
                  <div>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="cart-item-image"
                    />
                  </div>

                  {/* PRODUCT DETAILS */}
                  <div className="desc">
                    <span>
                      {item.brand}
                    </span>

                    <span>
                      {item.name}
                    </span>
                  </div>

                  {/* QUANTITY */}
                  <div className="quantity">

                    <button
                      className="plus-btn"
                      type="button"
                      onClick={() =>
                        handleIncreaseQuantity(
                          item.id
                        )
                      }
                    >
                      <i className="bi bi-plus-square-fill"></i>
                    </button>

                    <input
                      type="button"
                      value={item.cartQuantity}
                      readOnly
                    />

                    <button
                      className="minus-btn"
                      type="button"
                      onClick={() =>
                        handleDecreaseQuantity(
                          item.id
                        )
                      }
                    >
                      <i className="bi bi-dash-square-fill"></i>
                    </button>

                  </div>

                  {/* PRICE */}
                  <div
                    className="total-price"
                    style={{
                      textAlign: "center",
                    }}
                  >
                    ₹
                    {Number(item.price) *
                      item.cartQuantity}
                  </div>

                  {/* REMOVE */}
                  <button
                    className="remove-btn"
                    onClick={() =>
                      handleRemoveFromCart(
                        item.id
                      )
                    }
                  >
                    <i className="bi bi-trash3-fill"></i>
                  </button>

                </div>
              </li>
            ))}

            {/* TOTAL */}
            <div className="total">
              Total: ₹{totalPrice}
            </div>

            {/* CHECKOUT */}
            <Button
              className="btn btn-primary"
              style={{
                width: "100%",
              }}
              onClick={() =>
                setShowModal(true)
              }
            >
              Checkout
            </Button>
          </>
        )}
      </div>

      <CheckoutPopup
        show={showModal}
        handleClose={() =>
          setShowModal(false)
        }
        cartItems={cartItems}
        totalPrice={totalPrice}
        handleCheckout={handleCheckout}
      />
    </div>
  );
};

export default Cart;
