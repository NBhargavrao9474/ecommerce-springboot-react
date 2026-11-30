import axios from "../axios";
import { useState, useEffect, createContext } from "react";

const AppContext = createContext({
  data: [],
  isError: "",
  cart: [],
  addToCart: (product) => {},
  removeFromCart: (productId) => {},
  refreshData: () => {},
  clearCart: () => {},
});

export const AppProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [isError, setIsError] = useState("");

  const [cart, setCart] = useState(
    JSON.parse(localStorage.getItem("cart")) || []
  );

  // =========================
  // ADD TO CART
  // =========================
  const addToCart = (product) => {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      // Don't allow more than available stock
      if (existingProduct.cartQuantity < product.quantity) {
        const updatedCart = cart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                cartQuantity: item.cartQuantity + 1,
              }
            : item
        );

        setCart(updatedCart);
        localStorage.setItem(
          "cart",
          JSON.stringify(updatedCart)
        );
      } else {
        alert(
          `Only ${product.quantity} items are available in stock`
        );
      }
    } else {
      // Add new product with cart quantity = 1
      const updatedCart = [
        ...cart,
        {
          ...product,
          cartQuantity: 1,
        },
      ];

      setCart(updatedCart);
      localStorage.setItem(
        "cart",
        JSON.stringify(updatedCart)
      );
    }
  };

  // =========================
  // REMOVE FROM CART
  // =========================
  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(
      (item) => item.id !== productId
    );

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  // =========================
  // GET PRODUCTS
  // =========================
  const refreshData = async () => {
    try {
      const response = await axios.get("/products");

      setData(response.data);
      setIsError("");
    } catch (error) {
      console.error("Error fetching products:", error);
      setIsError(error.message);
    }
  };

  // =========================
  // CLEAR CART
  // =========================
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  // Fetch products when app starts
  useEffect(() => {
    refreshData();
  }, []);

  // Keep localStorage synchronized
  useEffect(() => {
    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  return (
    <AppContext.Provider
      value={{
        data,
        isError,
        cart,
        addToCart,
        removeFromCart,
        refreshData,
        clearCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
