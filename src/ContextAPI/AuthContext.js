import React, { createContext, useState, useContext, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useCart } from "../ContextAPI/CartContext";
import { BASE_URL } from '../config/apiConfig';

const AuthContext = createContext();
const isSessionExpired = () => {
  const expiryTime = sessionStorage.getItem("expiry");
  if (!expiryTime) return true;
  return new Date().getTime() > new Date(expiryTime).getTime();
};

export const AuthProvider = ({ children }) => {
  const { clearCart } = useCart();
  const [user, setUser] = useState({ 
    id: "mock-id", 
    sales_person: "Mock User", 
    subrole: "admin",
    employeeid: "mock-emp-id",
    employeeCode: "mock-emp-code"
  });
  const [token, setToken] = useState("mock-token");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Auth disabled: skipping session check
    // const storedId = sessionStorage.getItem("id");
    // ...
  }, []);

  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${BASE_URL}/login_sales_test`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(credentials),
        }
      );

      const data = await response.json();
      console.log("login data", data);
      if (!response.ok) {
        console.log(data.message);
        throw new Error(data.message || "Login failed");
      }
      const dataAllnew = JSON.stringify(data.dataAll);
      const SapData = JSON.stringify(data.sapData);
      setUser(data.user);
      setToken(data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem(
        "sales_person",
        data.user.sales_person.toLowerCase()
      );
      sessionStorage.setItem("role", data.user.subrole);
      sessionStorage.setItem("DealerData", dataAllnew);
      sessionStorage.setItem("SapDealerData", SapData);
      sessionStorage.setItem("employeeID", data.user.employeeid);
      sessionStorage.setItem("coordinator", data.user.coordinator);
      sessionStorage.setItem("employeeCode", data.user.employeeCode); // "6"  ✅ REQUIRED
      sessionStorage.setItem("sales_person", data.user.sales_person);
      if (data.technicians) {
        sessionStorage.setItem("technicians", JSON.stringify(data.technicians));
      }

      if (
        data.user.sales_person.toLowerCase() === "sadul singh" ||
        data.user.sales_person.toLowerCase() === "sangeetha k" ||
        data.user.sales_person.toLowerCase() === "samrin" ||
        data.user.sales_person.toLowerCase() === "kavya a"
      ) {
        sessionStorage.setItem("coordinator", 0);
      }
      const expiryTime = new Date(new Date().getTime() + 60 * 60 * 1000);
      sessionStorage.setItem("expiry", expiryTime.toISOString());
      toast.promise(
        new Promise((resolve) => {
          setTimeout(() => {
            window.location.href = "/dealer";
            resolve();
          }, 1100);
        }),
        {
          loading: "Logging in...",
          success: "Login successful!",
          error: "Something went wrong!",
        }
      );
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = (navigate) => {
    navigate("/");
    setUser(null);
    setToken(null);
    clearCart();
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("expiry");
    sessionStorage.removeItem("id");
    sessionStorage.removeItem("d_code");
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("sales_person");
    sessionStorage.removeItem("technician");
    sessionStorage.removeItem("selectedDealerId");
    sessionStorage.removeItem("employeeID");
    sessionStorage.removeItem("coordinator");
    sessionStorage.removeItem("BookingCard");
    sessionStorage.removeItem("DealerData");
    sessionStorage.removeItem("InvoiceCard");
    sessionStorage.removeItem("PriceList");
    sessionStorage.removeItem("leadsData");
    sessionStorage.removeItem("selectedDealer");
    sessionStorage.removeItem("leadsWithDetails");
    sessionStorage.removeItem("SapDealerData");
    localStorage.removeItem("slotMachineAnimationRun");
    sessionStorage.removeItem("points");
    sessionStorage.removeItem("MatchedSDState");
    toast.success("Logged out successfully");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, loading, error }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
