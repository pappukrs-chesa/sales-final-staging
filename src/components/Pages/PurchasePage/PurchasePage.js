import React, { useState, useEffect, useCallback, useMemo } from "react";
import { ExternalLink, X } from "react-feather";
import Sidebar from "../../Sidebar/Sidebar"; // Adjust the import path as necessary
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import { useCart } from "../../../ContextAPI/CartContext"; // Import the useCart hook
import "./PurchasePage.css";
import { CircleArrowLeft, CircleArrowRight } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import NotificationButton from "../../../Notification/NotificationButton";
import { useAuth } from "../../../ContextAPI/AuthContext";
import { toPostTax, getGstRate } from "../../../utils/taxHelper";
import { BASE_URL } from '../../../config/apiConfig';

const PurchasePage = () => {
  const { name } = useParams();
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [hoverIndex, setHoverIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage] = useState(8);
  const { addToCart } = useCart();
  const { isSidebarOpen } = useSidebar();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [currentEntries, setCurrentEntries] = useState([]);
  const [dropdownCategory, setDropdownCategory] = useState("");
  const [suctionType, setSuctionType] = useState({});
  const [allProducts, setAllProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [chairColors, setChairColors] = useState({});
  const [remarks, setRemarks] = useState({}); // State to store remarks for each product
  const { user, token } = useAuth();
  const [notFoundCount, setNotFoundCount] = useState(0);
  const [sapData, setSapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const usedNumbers = new Set();
  const [searchQuery, setSearchQuery] = useState("");

  const generateUniqueRandomNumber = () => {
    let randomNumber;
    do {
      randomNumber = Math.floor(Math.random() * 999999) + 1;
    } while (usedNumbers.has(randomNumber));
    usedNumbers.add(randomNumber);
    return randomNumber;
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
    } else {
    }
  }, [user, token, navigate]);

  useEffect(() => {
    filterProducts();
  }, [name, selectedCompany, selectedCategory, allProducts]);

  const productbaseURL =
    "https://chesadentalcare.com/possystem/admin/admin/uploads/product/";
  const companybaseURL =
    "https://chesadentalcare.com/possystem/admin/admin/uploads/dealers/";
  const categorybaseURL =
    "https://chesadentalcare.com/possystem/admin/admin/uploads/category/";

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return ""; // Return an empty string if amount is null, undefined, or NaN
    }
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  useEffect(() => {
    setTimeout(() => {
      setLoading(false); 
    }, 2000); 
  }, []);

  useEffect(() => {
    fetch(`${BASE_URL}/company`)
      .then((response) => response.json())
      .then((data) => setCompanies(data))
      .catch((error) => console.error("Error fetching companies:", error));
  }, []);

  useEffect(() => {
    fetch(`${BASE_URL}/category`)
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch((error) => console.error("Error fetching categories:", error));
  }, []);

  useEffect(() => {
    const decodedName = decodeURIComponent(name);
    setLoading(true)
    // Fetch all products
    fetch(`${BASE_URL}/products_all`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Network response was not ok: ${response.statusText}`
          );
        }
        return response.json();
      })
      .then((data) => {
        // Set all products initially with quantity 1
        const productsWithQuantity = data.map((product) => ({
          ...product,
          quantity: 1,
          uom: product.cat_name === "Rexins" ? "meter" : "unit",
        }));
        setAllProducts(productsWithQuantity);

        let filtered = productsWithQuantity;

        // Filter by company name if present
        if (decodedName) {
          filtered = filtered.filter(
            (product) =>
              product.company === decodedName ||
              product.cat_name === decodedName
          );
        }

        setFilteredProducts(filtered);
        setCurrentEntries(filtered);

        // Fetch colors for dental chairs
        productsWithQuantity.forEach((product) => {
          if (
            product.cat_name === "Dental Chairs" ||
            product.cat_name === "Combo Package"
          ) {
            fetchChairColors(product.name);
          }
        });

        // Extract item codes and call SAP API
        const itemCodes = productsWithQuantity.map((product) => product.code);
        const storedSapData = sessionStorage.getItem("sapProductDetails");

        if (storedSapData) {
          const sapData = JSON.parse(storedSapData);
          // console.log("Loaded SAP data from session storage:", sapData);
          setSapData(sapData);
          setLoading(false);
        } else {
          setLoading(true);
          console.log("running on else block");
          fetch(`${BASE_URL}/products_sap`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ itemCodes }), // Send the item codes as an array
          })
            .then((response) => {
              // console.log("SAP API Response Status:", response.status); 
              if (!response.ok) {
                throw new Error(
                  `SAP API response was not ok: ${response.statusText}`
                );
              }
              return response.json();
            })
            .then((fetchedSapData) => {
              // console.log(JSON.stringify(fetchedSapData).length);
              sessionStorage.setItem(
                "sapProductDetails",
                JSON.stringify(fetchedSapData)
              );
              // console.log("Fetched SAP Product Details:", fetchedSapData); 
              setSapData(fetchedSapData); // Store in state
              // Process SAP data as needed
              setLoading(false);
            })
            .catch((error) =>
              console.error("Error fetching SAP product details:", error)
            );
          setLoading(false);
        }
      })
      .catch((error) => console.error("Error fetching all products:", error));
  }, [name]);

  const filteredPrices = useMemo(() => {
    function filterByPriceList(sapData) {
      // console.log("sapData", sapData);
      if (!Array.isArray(sapData)) {
        console.error("sapData is null, undefined, or not an array");
        return [];
      }

      const priceListNumber = Number(sessionStorage.getItem("PriceList"));

      if (isNaN(priceListNumber)) {
        // console.error("Price list number is not valid");
        return [];
      }

      // console.log("Price List Number:", priceListNumber);

      const filteredProducts = sapData
        .map((product) => {
          if (!Array.isArray(product.ItemPrices)) {
            product.name.toLowerCase().includes(searchQuery.toLowerCase());
            console.warn(
              "ItemPrices is not an array or does not exist for product:",
              product
            );
            return null;
          }

          const matchingPrice = product.ItemPrices.find(
            (price) => price.PriceList === priceListNumber
          );

          if (matchingPrice) {
            return {
              itemCode: product.ItemCode, // Assuming `code` is the item code property
              price: matchingPrice.Price,
            };
          } else {
            return null;
          }
        })
        .filter((product) => product !== null);

      // console.log(
      //   "Filtered Products with Matching Price List:",
      //   filteredProducts
      // );
      return filteredProducts;
    }

    return filterByPriceList(sapData);
  }, [sapData]);

  const priceListMap = {
    1: "MRP",
    2: "MSP",
    5: "DP",
    6: "SDP",
    9: "CF",
  };

  const handleCompanyClick = (name) => {
    setCurrentPage(1);
    // console.log("company name", name);
    setSelectedCompany(name);
    setSelectedCategory(null);

    const encodedName = encodeURIComponent(name);

    fetch(
      `${BASE_URL}/company_details?company=${encodedName}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Network response was not ok: ${response.statusText}`
          );
        }
        return response.json();
      })
      .then((data) => {
        // console.log("Fetched data:", data);

        const productsWithQuantity = data.map((product) => ({
          ...product,
          quantity: 1,
          uom: product.cat_name === "Rexins" ? "meter" : "unit",
        }));
        setProducts(productsWithQuantity);
        setFilteredProducts(productsWithQuantity);
        setCurrentEntries(productsWithQuantity.slice(0, entriesPerPage));
      })
      .catch((error) => console.error("Error fetching products:", error));
  };

  const filterProducts = useCallback(() => {
    let filteredProducts = allProducts;
    if (name) {
      filteredProducts = filteredProducts.filter(
        (product) => product.company === name
      );
    } else {
      if (selectedCompany) {
        filteredProducts = filteredProducts.filter(
          (product) => product.company_name === selectedCompany
        );
      }
      if (selectedCategory) {
        filteredProducts = filteredProducts.filter(
          (product) => product.cat_name === selectedCategory
        );
      }
    }
    setProducts(filteredProducts);
  }, [name, selectedCompany, selectedCategory, allProducts]);

  const handleCategoryClick = (name) => {
    setCurrentPage(1);
    setSelectedCategory(name); // Set the selected category
    setSelectedCompany(null); // Reset the selected company

    fetch(
      `${BASE_URL}/category_details?cat_name=${encodeURIComponent(
        name
      )}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        // Add quantity field to each product
        const productsWithQuantity = data.map((product) => ({
          ...product,
          quantity: 1,
          uom: product.cat_name === "Rexins" ? "meter" : "unit",
        }));
        setProducts(productsWithQuantity);
        setFilteredProducts(productsWithQuantity); // Set filtered products
        setCurrentEntries(productsWithQuantity.slice(0, entriesPerPage)); // Update current entries for pagination
      })
      .catch((error) => console.error("Error fetching products:", error));
  };

  const fetchChairColors = async (name) => {
    try {
      const response = await fetch(
        `${BASE_URL}/chairs_color?name=${encodeURIComponent(
          name
        )}`
      );

      if (response.status === 404) {
        // Handle 404 not found case
        setNotFoundCount((prevCount) => prevCount + 1);
        return; // Early exit, no further processing needed
      }

      if (!response.ok) {
        // Handle other response errors if needed
        console.error(`Error fetching chair colors: ${response.status}`);
        return;
      }

      const data = await response.json();
      setChairColors((prevColors) => ({
        ...prevColors,
        [name]: data.length > 0 ? data : [], // Store data or an empty array if no data is found
      }));
    } catch (error) {
      // Handle network errors or unexpected errors
      console.error("Unexpected error:", error);
    }
  };

  const handleAddToCart = async (product, suctionType, remarks) => {
    // console.log("Add to suc", suctionType);
    console.log("products", product);
    // return
    try {
      if (product.cat_name === "Combo Package") {
        // Handle combo package logic as before
        const packageName = encodeURIComponent(product.name);
        const url = `${BASE_URL}/package?package_name=${packageName}`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(
            `Network response was not ok: ${response.statusText}`
          );
        }

        const packageItems = await response.json();

        const packageItem = packageItems.find(
          (item) => item.package_name === product.name
        );
        if (packageItem) {
          const itemsToAdd = [
            packageItem.pck1,
            packageItem.pck2,
            packageItem.pck3,
            packageItem.pck4,
            packageItem.pck5,
            packageItem.pck6,
          ].filter((item) => item !== "");

          const productsToAdd = itemsToAdd
            .map((itemName) =>
              allProducts.find((product) => product.name === itemName)
            )
            .filter(Boolean);

          for (const item of productsToAdd) {
            if (item) {
              const matchingProduct = sapData.find(
                (sap) => sap.ItemCode === item.code
              );
              if (matchingProduct) {
                const priceListNumber = Number(
                  sessionStorage.getItem("PriceList")
                );
                const sapPriceData = matchingProduct.ItemPrices.find(
                  (price) => price.PriceList === priceListNumber
                );
                const sapPrice = sapPriceData
                  ? sapPriceData.Price
                  : "Not Available";

                // console.log("Matching Product:", matchingProduct);
                // console.log(
                //   "Matching Product sapPrice:",
                //   sapPrice || "No sapPrice found"
                // );

                const uniqueNumber = generateUniqueRandomNumber();
                const updatedItem =
                  item.cat_name === "Dental Chairs" || item.cat_name === "Indian Chairs"
                    ? { ...item, color: product.color, uniqueNumber }
                    : { ...item, uniqueNumber };
                await addToCart({
                  ...updatedItem,
                  remarks,
                  quantity: product.quantity,
                  sapPrice: sapPrice,
                  gstRate: getGstRate(item.taxcode),
                  taxcode: item.taxcode,
                  package: 'package'
                });
              } else {
                console.error(
                  `Matching SAP product not found for item: ${item.name}`
                );
              }
            } else {
              console.error(`Product "${itemName}" not found in allProducts.`);
            }
          }
        } else {
          console.error("Package not found in the response");
        }
      } else if (
        product.subcat_name === "indian chairs" ||
        product.subcat_name === "indian chairs with pneumatic"
      ) {
        // Ensure suctionType is correctly obtained

        const selectedSuctionType = product.suctionType;

        if (selectedSuctionType === "Pneumatic Suction") {
          // Directly add the product to the cart with suctionType as Pneumatic Suction
          const uniqueNumber = generateUniqueRandomNumber();
          // console.log("Adding Pneumatic Suction to cart:", {
          //   ...product,
          //   suctionType: "Pneumatic Suction",
          //   remarks,
          // });
          await addToCart({
            ...product,
            suctionType: "Pneumatic Suction",
            remarks,
            uniqueNumber,
          });
          return; // Exit early to avoid processing other suction types
        } if (selectedSuctionType === "Provision Suction") {
          // Directly add the product to the cart with suctionType as Pneumatic Suction
          const uniqueNumber = generateUniqueRandomNumber();
          // console.log("Adding Pneumatic Suction to cart:", {
          //   ...product,
          //   suctionType: "Pneumatic Suction",
          //   remarks,
          // });
          await addToCart({
            ...product,
            suctionType: "Provision Suction",
            remarks,
            uniqueNumber,
          });
          return; // Exit early to avoid processing other suction types
        }
        // console.log("Selected Suction Type:", selectedSuctionType);
        // Log an error and exit if suctionType is missing
        if (!selectedSuctionType) {
          console.error(
            "Selected suction type is missing from product:",
            product
          );
          return; // Exit early if suctionType is critical
        }

        // Find the suction product based on the selected type
        const suctionProduct = allProducts.find(
          (p) => p.name === selectedSuctionType
        );
        console.log(
          "Selected Suction Type:",
          selectedSuctionType,
          "Suction Product:",
          suctionProduct
        );

        if (suctionProduct) {
          let matchingProduct;

         
          // Handle specific logic only for Suction 0.25 HP INBUILT
          if (selectedSuctionType === "Suction 0.25 HP INBUILT" || selectedSuctionType === "Durr VS-250") {
            // console.log("All Products:", allProducts);
            if (product.name === "Onyx Premium") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 194");
            } else if (product.name === "Onyx Regular") {
              matchingProduct = allProducts.find(
                (p) =>
                  p.name.trim().replace(/\n/g, "") ===
                  "ONYX REGULAR (NEW) DENTAL CHAIR WITH UNDERHANGING DELIVERY SYSTEM , LED LIGHT WITH ASSISTANT TRAY AND MOTORISED SUCTION"
              );
            } else if (product.name === "New Jwala Chair") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 179");
            } else if (product.name === "JAL Chair") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 193");
            } else if (product.name === "Ninja N4") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 102");
            }  else if (product.name === "O2 chair trolly tray" && selectedSuctionType === "Suction 0.25 HP INBUILT") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 116");
            }
            else if (product.name === "O2 chair trolly tray" && selectedSuctionType === "Durr VS-250") {
              matchingProduct = allProducts.find((p) => p.code === "DCH 117");
            }

            console.log("Matching Product:", matchingProduct); 
            console.log(
              "Matching Product sapPrice:",
              matchingProduct
                ? matchingProduct.sapPrice
                : "No matching product found"
            );
            
            if (matchingProduct) {
              const priceListNumber = Number(
                sessionStorage.getItem("PriceList")
              );
              const sapProduct = sapData.find(
                (sap) => sap.ItemCode === matchingProduct.code
              );
              const sapPriceData = sapProduct.ItemPrices.find(
                (price) => price.PriceList === priceListNumber
              );
              const sapPrice = sapPriceData
                ? sapPriceData.Price
                : "Not Available";
              const uniqueNumber = generateUniqueRandomNumber();
              await addToCart({
                ...matchingProduct,
                color: product.color,
                sapPrice: sapPrice,
                gstRate: getGstRate(matchingProduct.taxcode),
                taxcode: matchingProduct.taxcode,
                suctionType: suctionProduct.name,
                quantity: product.quantity,
                remarks,
                uniqueNumber,
              });
            } else {
              console.error("Matching product not found in allProducts.");
            }
          } else {
            const uniqueNumber = generateUniqueRandomNumber();
            await addToCart({
              ...product,
              color: product.color,
              suctionType: suctionProduct.name,
              remarks,
              uniqueNumber,
            });
          }
        } else {
          console.error(
            `Suction type "${selectedSuctionType}" not found in allProducts.`,
            allProducts
          );
        }
      } else {
        // console.log("Product added to cart:", { product, remarks });
        const uniqueNumber = generateUniqueRandomNumber();
        await addToCart({ ...product, remarks, uniqueNumber });

        const selectedSuctionType = product.suctionType;
        if (
          selectedSuctionType &&
          selectedSuctionType !== "Pneumatic Suction" && product.cat_name !== "Indian Chairs"
        ) {
          const suctionProduct = allProducts.find(
            (p) => p.name === selectedSuctionType
          );
          if (suctionProduct) {
            const priceListNumber = Number(sessionStorage.getItem("PriceList"));

            // Define matchingProduct by finding it in sapData based on the product code
            const matchingProduct = sapData.find(
              (sap) => sap.ItemCode === suctionProduct.code
            );

            if (matchingProduct) {
              const sapPriceData = matchingProduct.ItemPrices.find(
                (price) => price.PriceList === priceListNumber
              );
              const sapPrice = sapPriceData
                ? sapPriceData.Price
                : "Not Available";

              // console.log("Matching Product:", matchingProduct);
              // console.log(
              //   "Matching Product sapPrice:",
              //   sapPrice || "No sapPrice found"
              // );

              // console.log("Suction added to cart:", suctionProduct);
              const uniqueNumber = generateUniqueRandomNumber();
              await addToCart({
                ...suctionProduct,
                quantity: product.quantity,
                sapPrice: sapPrice,
                gstRate: getGstRate(suctionProduct.taxcode),
                taxcode: suctionProduct.taxcode,
                uniqueNumber,
              });
            } else {
              console.error(
                "Matching SAP product not found for suction product:",
                suctionProduct
              );
            }
          } else {
            console.error(
              `Suction type "${selectedSuctionType}" not found in allProducts.`
            );
          }
        }
      }
    } catch (error) {
      console.error(`Error handling add to cart for ${product.name}:`, error);
    }
  };
  

  const handleQuantityChange = (id, value) => {
    // Function to update the quantity in a product array
    const updateQuantity = (productArray) => {
      return productArray.map((product) =>
        product.id === id ? { ...product, quantity: value } : product
      );
    };

    // Update the `allProducts` state to ensure consistency across all filters
    setAllProducts((prevAllProducts) => updateQuantity(prevAllProducts));

    // Update the `filteredProducts` state to reflect changes in the current view
    setFilteredProducts((prevFilteredProducts) =>
      updateQuantity(prevFilteredProducts)
    );

    // Update the `currentEntries` to ensure displayed entries are also updated
    setCurrentEntries((prevCurrentEntries) =>
      updateQuantity(prevCurrentEntries)
    );
  };

  const handleDropdownChange = (event) => {
    const selectedCategory = event.target.value;
    setDropdownCategory(selectedCategory);
    handleCategoryClick(selectedCategory);
  };

  const renderAddToCartButton = (product, suctionType) => {
    return (
      <td>
        <button
          className="CartBtn"
          onClick={() =>
            handleAddToCart(product, suctionType, remarks[product.id] || "")
          }
          disabled={product.sapPrice==="Not Available"} 
        >
          <span className="IconContainer">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="1em"
              viewBox="0 0 576 512"
              fill="rgb(17, 17, 17)"
              className="cart"
            >
              <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
            </svg>
          </span>
          <p className="namesnow">Add to Cart</p>
        </button>

        {/* <button onClick={() => handleAddToCart(product, suctionType, remarks[product.id] || '')} className="action-button">Add to Cart</button> */}
      </td>
    );
  };

  const handleRemarksChange = (productId, remarksText) => {
    // console.log("remarks", remarksText)
    setRemarks((prevRemarks) => ({
      ...prevRemarks,
      [productId]: remarksText,
    }));
    // console.log("overall",remarks)
  };

  const renderSuctionTypeDropdown = (product) => {
    if (product.cat_name === "Dental Chairs" && product.code === 'DCH 119') {
      return (
        <td>
          <select
            value={suctionType[product.id] || ""}
            onChange={(e) =>
              handleSuctionTypeChange(product.id, e.target.value)
            }
          >
            <option value="">Select Suction Type</option>
            <option value="Provision Suction">Provision Suction</option>
            <option value="Suction 0.25 HP Mobile">
              Suction 0.25 HP Mobile
            </option>
            <option value="Suction 0.25 HP INBUILT">
              Suction 0.25 HP INBUILT
            </option>
            <option value="Durr VS-250">Durr VS-250</option>
            <option value="Durr VS-300">Durr VS-300</option>
          </select>
        </td>
      );
    }
    else if (product.cat_name === "Dental Chairs") {
      return (
        <td>
          <select
            value={suctionType[product.id] || ""}
            onChange={(e) =>
              handleSuctionTypeChange(product.id, e.target.value)
            }
          >
            <option value="">Select Suction Type</option>
            <option value="Pneumatic Suction">Pneumatic Suction</option>
            <option value="Suction 0.25 HP Mobile">
              Suction 0.25 HP Mobile
            </option>
            <option value="Suction 0.25 HP INBUILT">
              Suction 0.25 HP INBUILT
            </option>
            <option value="Durr VS-250">Durr VS-250</option>
            <option value="Durr VS-300">Durr VS-300</option>
          </select>
        </td>
      );
    } else if (
      product.cat_name === "Indian Chairs" && product.code === 'DCH 117'
    ) {
      return (
        <td>
          <select
            value={suctionType[product.id] || ""}
            onChange={(e) =>
              handleSuctionTypeChange(product.id, e.target.value)
            }
          >
            <option value="">Select Suction Type</option>
            <option value="Suction 0.25 HP INBUILT">
            Durr VS-250
            </option>
          </select>
        </td>
      );
    } else if (
      product.cat_name === "Indian Chairs" 
    ) {
      return (
        <td>
          <select
            value={suctionType[product.id] || ""}
            onChange={(e) =>
              handleSuctionTypeChange(product.id, e.target.value)
            }
          >
            <option value="">Select Suction Type</option>
            <option value="Suction 0.25 HP INBUILT">
              Suction 0.25 HP INBUILT
            </option>
          </select>
        </td>
      );
    }  else {
      return <td>Not Applicable</td>;
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleSuctionTypeChange = (productId, suctionType) => {
    // Update the suctionType in the suctionTypes state (if you're tracking it separately)
    setSuctionType((prevSuctionTypes) => ({
      ...prevSuctionTypes,
      [productId]: suctionType,
    }));

    // Function to update the suctionType in a product array
    const updateSuctionType = (productArray) => {
      return productArray.map((product) =>
        product.id === productId
          ? { ...product, suctionType: suctionType }
          : product
      );
    };

    // Update the `allProducts` state to ensure consistency across all filters
    setAllProducts((prevAllProducts) => updateSuctionType(prevAllProducts));

    // Update the `filteredProducts` state to reflect changes in the current view
    setFilteredProducts((prevFilteredProducts) =>
      updateSuctionType(prevFilteredProducts)
    );

    // Update the `currentEntries` to ensure displayed entries are also updated
    setCurrentEntries((prevCurrentEntries) =>
      updateSuctionType(prevCurrentEntries)
    );
  };

  const handleColorChange = (productId, color) => {
    // Function to update the color in a product array
    const updateColor = (productArray) => {
      return productArray.map((product) =>
        product.id === productId ? { ...product, color: color } : product
      );
    };

    // Update the `products` state
    setProducts((prevProducts) => updateColor(prevProducts));

    // Update the `allProducts` state to ensure consistency across all filters
    setAllProducts((prevAllProducts) => updateColor(prevAllProducts));

    // Update the `filteredProducts` state to reflect changes in the current view
    setFilteredProducts((prevFilteredProducts) =>
      updateColor(prevFilteredProducts)
    );

    // Update the `currentEntries` to ensure displayed entries are also updated
    setCurrentEntries((prevCurrentEntries) => updateColor(prevCurrentEntries));
  };

  const renderColorDropdown = (product) => {
    const colors = chairColors[product.name]; // Assuming chairColors is an object

    if (!colors || colors.length === 0) {
      return <td>Not Applicable</td>;
    }

    // Check if product category is 'Dental Chairs' or 'Combo Package'
    if (
      product.cat_name === "Dental Chairs" ||
      product.cat_name === "Combo Package"
    ) {
      return (
        <td>
          <select
            value={product.color || ""}
            onChange={(e) => handleColorChange(product.id, e.target.value)}
          >
            <option value="">Select Color</option>
            {colors.map((color, index) => (
              <option key={index} value={color.color}>
                {color.color}
              </option>
            ))}
          </select>
        </td>
      );
    } else if (product.cat_name === "Indian Chairs") {
      // Render different content for 'Another Category'
      return (
        <td>
          <select
            value={selectedColor}
            onChange={(e) => handleColorChange(product.id, e.target.value)}
          >
            <option value="">Select a color</option>
            <option value="CH-F - Purple" style={{ color: "#A020F0" }}>
              CH-F - Purple
            </option>
            <option value="CH-P - Apple Green" style={{ color: "#3f9999" }}>
              CH-P - Apple Green
            </option>
            <option value="CH-D - Dark Blue" style={{ color: "#39609b" }}>
              CH-D - Dark Blue
            </option>
            <option value="CH-B - Sea Green" style={{ color: "#2E8B57" }}>
              CH-B - Sea Green
            </option>
            <option value="CH-K - Putty" style={{ color: "#e7df94" }}>
              CH-K - Putty
            </option>
            <option value="CH-E - Maroon" style={{ color: "#800000" }}>
              CH-E - Maroon
            </option>
            <option value="CH-C - Deep Blue" style={{ color: "#00008B" }}>
              CH-C - Deep Blue
            </option>
            <option value="CH-O - Off White" style={{ color: "#e1ded7" }}>
              CH-O - Off White
            </option>
            <option value="CH-Q - Silver" style={{ color: "#808080" }}>
              CH-Q - Silver
            </option>
            <option value="CH-H - Pink" style={{ color: "#E0115F" }}>
              CH-H - Pink
            </option>
            <option value="CH-J - Yellow" style={{ color: "#FFFF00" }}>
              CH-J - Yellow
            </option>
            <option value="CH-I - Orange" style={{ color: "#c55530" }}>
              CH-I - Orange
            </option>
            <option value="CH-A - Gross Green" style={{ color: "#388004" }}>
              CH-A - Gross Green
            </option>
            <option value="CH-L - Brown" style={{ color: "#964B00" }}>
              CH-L - Brown
            </option>
            <option value="CH-R - Sky Blue" style={{ color: "#87CEEB" }}>
              CH-R - Sky Blue
            </option>
            <option value="CH-M - Copper" style={{ color: "#B87333" }}>
              CH-M - Copper
            </option>
          </select>
          {/* Your custom rendering logic for 'Another Category' */}
        </td>
      );
    } else if (product.cat_name === "Yet Another Category") {
      // Render different content for 'Yet Another Category'
      return (
        <td>
          {/* Your custom rendering logic for 'Yet Another Category' */}
          <p>Custom content for Yet Another Category</p>
        </td>
      );
    } else {
      return <td>Not Applicable</td>;
    }
  };

  const renderProductRow = (product) => (
    <tr key={product.id}>
      <td>{product.name}</td>
      {renderSuctionTypeDropdown(product)}
      {renderColorDropdown(product)}
    </tr>
  );

  const displayedProducts = 
    filteredProducts.length > 0 ? filteredProducts : allProducts.filter(
        product => product.cat_name !== 'Indian Chairs'
    );

  // const indexOfLastEntry = currentPage * entriesPerPage;
  // const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
  // const currentEntries1 = displayedProducts.slice(
  //   indexOfFirstEntry,
  //   indexOfFirstEntry + entriesPerPage
  // );
  // const totalPages = Math.ceil(displayedProducts.length / entriesPerPage);

  // const handleNextPage = () => {
  //   setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
  // };

  // const handlePrevPage = () => {
  //   setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  // };

  // const handlePageClick = (pageNumber) => {
  //   setCurrentPage(pageNumber);
  // };

  // const maxPageNumbersToShow = 5;
  // const pageGroup = Math.ceil(currentPage / maxPageNumbersToShow);
  // const startPage = (pageGroup - 1) * maxPageNumbersToShow + 1;
  // const endPage = Math.min(startPage + maxPageNumbersToShow - 1, totalPages);

  const scrollCompanies = (direction) => {
    const container = document.querySelector(".purchase-top-companies");
    const scrollAmount = 200; // Adjust as necessary
    if (direction === "left") {
      container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const scrollCategories = (direction) => {
    const container = document.querySelector(".purchase-category");
    const scrollAmount = 200; // Adjust as necessary
    if (direction === "left") {
      container.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    } else {
      container.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const filteredSearchProducts = useMemo(() => {
    // Filter displayedProducts based on the search query
    return displayedProducts.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [displayedProducts, searchQuery]);
  
  const currentEntriesWithPrices = useMemo(() => {
    const priceMap = new Map(
      filteredPrices.map((price) => [price.itemCode, price.price])
    );
  
    return filteredSearchProducts.map((product) => ({
      ...product,
      sapPrice: priceMap.get(product.code) || "Not Available",
      gstRate: getGstRate(product.taxcode),
      taxcode: product.taxcode,
    }));
  }, [filteredSearchProducts, filteredPrices]);
  
  // Pagination
  const indexOfLastEntry = currentPage * entriesPerPage;
  const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
  const currentEntries1 = currentEntriesWithPrices.slice(
    indexOfFirstEntry,
    indexOfLastEntry
  );
  const totalPages = Math.ceil(filteredSearchProducts.length / entriesPerPage);
  
  // Pagination controls
  const handleNextPage = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
  };
  
  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
  };
  
  const handlePageClick = (pageNumber) => {
    setCurrentPage(pageNumber);
  };
  
  const maxPageNumbersToShow = 5;
  const pageGroup = Math.ceil(currentPage / maxPageNumbersToShow);
  const startPage = (pageGroup - 1) * maxPageNumbersToShow + 1;
  const endPage = Math.min(startPage + maxPageNumbersToShow - 1, totalPages);
  

  

  return (
    <>
      <div
        className={`sales-dashboard-chesa ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
        style={{ backgroundColor: "rgba(242, 242, 242, 1.97)" }}
      >
        <div
        >
            <span>
              <NotificationButton />
            </span>
        </div>      
        <Sidebar />
        <div className="main-content" style={{ left: "87%" }}>
        <div className="header">
          <h1
            className="company-name1"
            style={{ position: "relative", top: "5px", left: "23px" }}
          >
            Place Order
          </h1>
          <br />
        </div>
          <div className="purchase-page">
            <div className="purchase-companies-list-container">
              <h2>Select a Company</h2>
              <div className="purchase-companies-list">
                <button
                  className="chevron-button-purchase-left"
                  onClick={() => scrollCompanies("left")}
                >
                  <span>
                    <CircleArrowLeft />
                  </span>
                </button>
                <div className="purchase-top-companies">
                  {companies.map((company) => (
                    <div
                      key={company.id}
                      className="purchase-company-card"
                      onClick={() => handleCompanyClick(company.company)}
                    >
                      <div className="purchase-image-container">
                        <img
                          src={`${companybaseURL}${company.image}`}
                          alt={company.company}
                          className="purchase-company-image"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  className="chevron-button-purchase-right"
                  onClick={() => scrollCompanies("right")}
                >
                  <span>
                    <CircleArrowRight />
                  </span>
                </button>
              </div>
            </div>
            <div className="purchase-category-list-container">
              <h2>Select a Category</h2>
              <div className="purchase-category-list">
                <button
                  className="chevron-button-purchase-left"
                  onClick={() => scrollCategories("left")}
                >
                  <span>
                    <CircleArrowLeft />
                  </span>
                </button>
                <div className="purchase-category">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="purchase-category-card"
                      onClick={() => handleCategoryClick(category.cat_name)}
                    >
                      <div className="purchase-image-container">
                        <img
                          src={`${categorybaseURL}${category.image}`}
                          alt={category.cat_name}
                          className="purchase-category-image"
                        />
                      </div>
                      <h3 className="purchase-category-name">
                        {category.cat_name}
                      </h3>
                    </div>
                  ))}
                </div>
                <button
                  className="chevron-button-purchase-right"
                  onClick={() => scrollCategories("right")}
                >
                  <span>
                    <CircleArrowRight />
                  </span>
                </button>
              </div>
            </div>
            <div className="purchase-product-details-container">
              <div className="category-dropdown">
                <select
                  value={dropdownCategory}
                  onChange={handleDropdownChange}
                  className="purchase-select-dropdown"
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.cat_name}>
                      {category.cat_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="purchase-product-details">
                <div>
                  <h2>
                    {selectedCompany
                      ? `Products for ${selectedCompany}`
                      : selectedCategory
                      ? ` Products for ${selectedCategory}`
                      : "All Products"}
                  </h2>
                  <div
                    className="search-bar-container"
                  >
                    <input
                      type="text"
                      placeholder="Search by product name"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      className="search-bar"
                    />
                  </div>
                  <div className="purchase-product-table-wrapper">
                    <table
                      className={`tableman ${
                        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
                      }`}
                    >
                      <thead>
                        <tr>
                          <th>Id</th>
                          <th>Item Code</th>
                          <th>Image</th>
                          <th>Product Name</th>
                          <th>Price With Tax</th>
                          <th>Quantity (UOM)</th>
                          <th>Suction Type</th>
                          <th>Color</th>
                          <th>Specification</th>
                          <th>Add to Cart</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentEntries1.map((product, index) => (
                          <tr key={product.id}>
                            <td>{product.id}</td>
                            <td>{product.code}</td>
                            <td
                              className="purchase-product-image-container"
                              onMouseEnter={() => setHoverIndex(index)}
                              onMouseLeave={() => setHoverIndex(null)}
                            >
                              {product.cat_name === "Rexins" ? (
                                <div
                                  style={{
                                    width: "50px",
                                    height: "50px",
                                    backgroundColor: "#87CEEB",
                                    borderRadius: "6px",
                                    border: "1px solid #ccc",
                                  }}
                                  title="Sky Blue"
                                />
                              ) : (
                                <>
                                  {/* Main Image */}
                                  <img
                                    src={`${productbaseURL}${product.image}`}
                                    alt={product.code}
                                    className="purchase-product-image"
                                  />

                                  {/* Show zoomed image based on the index */}
                                  <div
                                    className={`zoomed-image ${
                                      index < 2 ? "show-below" : "show-above"
                                    }`}
                                    style={{
                                      display:
                                        hoverIndex === index ? "block" : "none",
                                    }}
                                  >
                                    <img
                                      src={`${productbaseURL}${product.image}`}
                                      alt={product.code}
                                      className="big-image"
                                    />
                                  </div>
                                </>
                              )}
                            </td>
                            <td>{product.name}</td>
                            <td>
                              {sessionStorage.getItem('sapProductDetails') ?  (
                              loading ? (
                                <span>Loading....</span>
                              ) : (
                                product.sapPrice>0 ? formatCurrency(toPostTax(product.sapPrice, product.taxcode)) : "Not Available"
                              )): <span>Loading...</span>}
                            </td>{" "}
                            {/* Display SAP Price */}
                            <td>
                              <input
                                type="number"
                                value={product.quantity === 0 ? "" : product.quantity}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  if (raw === "") {
                                    handleQuantityChange(product.id, 0);
                                  } else if (product.cat_name === "Rexins") {
                                    handleQuantityChange(product.id, parseFloat(raw));
                                  } else {
                                    handleQuantityChange(product.id, parseInt(raw, 10));
                                  }
                                }}
                                min={product.cat_name === "Rexins" ? "0.1" : "1"}
                                step={product.cat_name === "Rexins" ? "0.1" : "1"}
                                placeholder={product.cat_name === "Rexins" ? "mtrs" : "qty"}
                                className="quantity-input"
                              />
                              {product.cat_name === "Rexins" && (
                                <span style={{ marginLeft: "4px", fontSize: "12px", color: "#666" }}>mtrs</span>
                              )}
                            </td>
                            {renderSuctionTypeDropdown(product)}
                            {renderColorDropdown(product)}
                            <td>
                              <textarea
                                className="textarea-purchase"
                                placeholder="Enter remarks"
                                value={remarks[product.id] || ""}
                                onChange={(e) =>
                                  handleRemarksChange(
                                    product.id,
                                    e.target.value
                                  )
                                }
                              />
                            </td>{" "}
                            {/* Placeholder for specification */}
                            {renderAddToCartButton(product)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="pagination">
                      <button
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                        className="pagination-button"
                      >
                        Previous
                      </button>
                      {Array.from(
                        { length: endPage - startPage + 1 },
                        (_, index) => startPage + index
                      ).map((page) => (
                        <button
                          key={page}
                          onClick={() => handlePageClick(page)}
                          className={`pagination-button ${
                            currentPage === page ? "page-button active" : ""
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="pagination-button"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PurchasePage;
