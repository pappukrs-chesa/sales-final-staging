import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../Sidebar/Sidebar";
import NotificationButton from "../../../Notification/NotificationButton";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import "./NewOrderForm.css";
import { toast } from "react-hot-toast";
import { Truck, TrainFront, Bank2, Bank } from "react-bootstrap-icons";
import { useCart } from "../../../ContextAPI/CartContext";
import { CSSTransition, TransitionGroup } from "react-transition-group";
import EnterLeadsModal from "../EnterLeads/EnterLeadsModal";
import { FaSearch } from "react-icons/fa";
import { Modal, Radio, Button, Input, Typography } from "antd";
import { toPostTax, getGstRate } from "../../../utils/taxHelper";
import { BASE_URL } from '../../../config/apiConfig';

const NewOrderForm = ({ onData }) => {
  const location = useLocation();

  const [newModal, setNewModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [advanceErrorMessage, setAdvanceErrorMessage] = useState("");
  const { isSidebarOpen } = useSidebar();
  const [formErrors, setFormErrors] = useState({});
  const [leads, setleads] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const leadsPerPage = 5;
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [payId, setPayId] = useState("");
  const [file, setFile] = useState([]);
  const { clearCart } = useCart();
  const [orderId, setOrderId] = useState("");
  const { cartItems } = location.state || { cartItems: [] };
  const { specs } = location.state;
  const { wosonBundle } = location.state || { wosonBundle: { freeDistiller: false } };
  const [initialOrderValue, setInitialOrderValue] = useState(0);
  const [businessPartner, setBusinessPartner] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLeadTerm, setSearchLeadTerm] = useState("");
  const [totalPointsAmount, setTotalPointsAmount] = useState(0);

  // console.log("cartItems", cartItems);
  const navigate = useNavigate();

  const storedSapData = sessionStorage.getItem("sapProductDetails");
  const sapData = JSON.parse(storedSapData);

  const storedId = sessionStorage.getItem("user");
  const userObj = JSON.parse(storedId);
  const employeeId = userObj.employeeid;

  // console.log("sapData", sapData);

  const matchedDealerState = sessionStorage.getItem("MatchedSDState");

  const matchedMHDealerData = sessionStorage.getItem("matchedMHDealerData");
  const mhDealerData = JSON.parse(matchedMHDealerData);

  const [formData, setFormData] = useState({
    advanceAmount: 1000,
    balanceAmount: 0,
    expectedDispatchDate: "",
    freightDetails: "",
    logisticType: "",
    clinicOpeningDate: "",
    paymentMode: "Offline",
    doctorOrCompany: "",
    gstNumber: "",
    customerRefNo: "",
    orderValue: 0,
  });
  const [shippingAddress, setShippingAddress] = useState({
    customerName: "",
    email: "",
    phone: "",
    city: "",
    state: "",
    pincode: "",
    shipping_address: "",
  });

  const [billingAddress, setBillingAddress] = useState({
    bName: "",
    bemail: "",
    bphone: "",
    bcity: "",
    bstate: "",
    bpincode: "",
    billing_address: "",
  });

  const openModal = () => {
    setNewModal(true);
  };

  const closeModal = () => {
    setNewModal(false);
  };

  // console.log("Mydata",location.state.onData)
  const UniqueIDs = location.state.onData;
  // console.log("ner",...location.state.onData)

  const handleShippingChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleBillingChange = (e) => {
    const { name, value } = e.target;
    setBillingAddress((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const [items, setItems] = useState(
    cartItems.map((item) => {
      // Check if this is part of Woson bundle
      const hasWosonTanda = cartItems.some(i => i.code === 'ATC/WOS/001');
      const isDistiller = item.code === 'STE 404';
      
      if (hasWosonTanda && isDistiller) {
        const priceList = sessionStorage.getItem('PriceList');
        
        // DP (3) and SDP (4): 100% discount (free)
        if (priceList === '3' || priceList === '4') {
          return { ...item, discount: 100 };
        }
        
        // MRP (1): ₹3,500 post-tax discount
        if (priceList === '1') {
          const postTaxPrice = toPostTax(item.sapPrice, item.taxcode);
          const discountPercent = (3500 / postTaxPrice) * 100;
          return { ...item, discount: Math.min(discountPercent, 100) };
        }

        // MSP (2): ₹6,000 post-tax discount
        if (priceList === '2') {
          const postTaxPrice = toPostTax(item.sapPrice, item.taxcode);
          const discountPercent = (6000 / postTaxPrice) * 100;
          return { ...item, discount: Math.min(discountPercent, 100) };
        }
      }
      
      return { ...item, discount: 0 };
    })
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevFormData) => {
      const newFormData = { ...prevFormData, [name]: value };

      if (name === "freightDetails") {
        if (value === "PAID") {
          setItems((prevItems) => {
            const transportationItemExists = prevItems.some(
              (item) => item.id === "TC 02"
            );

            if (!transportationItemExists) {
              return [
                ...prevItems,
                {
                  id: "TC 02",
                  code: "TC 02",
                  name: "Transportation",
                  msp: 0,
                  mrp: 0,
                  sapPrice: 0,
                  quantity: 1,
                  discount: 0,
                  taxcode: "GST18",
                  color: "N/A",
                  remarks: "Transport expenses",
                  image: "transport.png",
                },
              ];
            }

            return prevItems;
          });
        } else if (value === "TO PAY") {
          setItems((prevItems) =>
            prevItems.filter((item) => item.id !== "TC 02")
          );
        }
      }

      if (name === "advanceAmount" || name === "orderValue") {
        const balanceAmount =
          newFormData.orderValue - newFormData.advanceAmount;
        newFormData.balanceAmount = balanceAmount >= 0 ? balanceAmount : 0;
        const advanceAmount = parseFloat(
          name === "advanceAmount" ? value : formData.advanceAmount
        );
        const orderValue = parseFloat(
          name === "orderValue" ? value : formData.orderValue
        );

        if (orderValue > 0 && advanceAmount < 0.3 * orderValue) {
          setAdvanceErrorMessage(
            "Advance amount must be at least 30% of the order value."
          );
        } else {
          setAdvanceErrorMessage("");
        }
      }
      localStorage.setItem("orderFormData", JSON.stringify(newFormData));
      return newFormData;
    });
  };

  useEffect(() => {
    const total = items
      .filter(
        (item) =>
          item.subcat_name !== "Laser" && item.subcat_name !== "Scanner"
      )
      .reduce((sum, item) => sum + item.sapPrice * item.quantity, 0);

    const totalString = total.toString();
    setTotalPointsAmount(totalString);
  }, [items]);

  const handleDoctorOrCompanyChange = (e) => {
    const { value } = e.target;
    setFormData({ ...formData, doctorOrCompany: value });
  };

  const handleDiscountChange = (index, value) => {
    const discount = parseFloat(value) || 0;
    if (discount < 0 || discount > 100) return;
    
    setItems(prevItems => {
      const updatedItems = [...prevItems];
      updatedItems[index] = { ...updatedItems[index], discount };
      return updatedItems;
    });
  };

  const calculateGrossPrice = (item) => {
    return calculatePriceAfterDiscount(item) * item.quantity;
  };

  const generateUniqueId = (existingIds = new Set()) => {
    let id;
    do {
      id = Math.floor(Math.random() * 1000000);
    } while (existingIds.has(id));
    return id;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    // console.log("bdetails", billingAddress);

    let sequenceIds;

    if (employeeId !== 8) {
      if (selectedLeads.length === 0) {
        toast.error("Please select an associated lead.");
        return;
      } else {
        sequenceIds = selectedLeads[0].SalesOpportunities.SequentialNo;
      }
    }
    const storedRole = sessionStorage.getItem("role");
    const sales_emp = sessionStorage.getItem("sales_person");
    const storedDCode = sessionStorage.getItem("d_code");

    if (!payId || !file || !cartItems.length) {
      toast.error("Please fill all fields and ensure cart has items.");
      return;
    }

    const orderId = cartItems.map((item) => item.uniqueNumber);
    if (!orderId || orderId.length === 0) {
      toast.error("Order ID is missing.");
      return;
    }

    const productNames = items.map((item) => item.name);
    const names = productNames.join(", ");
    const quantity = items.map((item) => item.quantity);
    const quan = quantity.join(", ");
    const productColor = items.map((item) => item.color);
    const col = productColor.join(", ");

    const {
      logisticType,
      paymentMode,
      expectedDispatchDate,
      clinicOpeningDate,
      balanceAmount,
      advanceAmount,
    } = formData;
    const { customerName, email, phone, shipping_address, state, pincode } =
      shippingAddress;
    const { bName, bemail, bphone, billing_address, bstate, bpincode, bcity } =
      billingAddress;

    const currentDate = new Date().toISOString().split("T")[0];
    // console.log("storedDCode", storedDCode);
    // return

    const totalAmount = formData.orderValue;
    const pendingAmount = totalAmount - (advanceAmount || 0);

    // console.log("totalAmount", totalAmount);
    // console.log("pendingAmount", pendingAmount);

    let dCode;
    if (matchedDealerState === "GJ") {
      dCode = mhDealerData?.value?.[0]?.CardCode || "";
    } else {
      dCode = storedDCode === "Direct Order" ? "1234" : storedDCode;
    }

    const addOrderDetails = {
      id: orderId[0],
      role: storedRole || "",
      exe_name: sales_emp,
      cno: "",
      d_code: dCode,
      products: names,
      qty: quan,
      color: col || "",
      log_type: logisticType || "",
      name: customerName,
      email: email,
      phone: phone,
      address: shipping_address,
      country: "India",
      state: state,
      pincode: pincode,
      pay_mode: paymentMode || "",
      bname: billingAddress.bName,
      bemail: billingAddress.bemail,
      bphone: billingAddress.bphone,
      baddress: billingAddress.billing_address,
      bcity: billingAddress.bcity,
      city: shippingAddress.city,
      bstate: billingAddress.bstate,
      bpincode: billingAddress.bpincode,
      subdealer: matchedDealerState === "GJ" ? storedDCode : "1234",
      expect_date: expectedDispatchDate || "",
      opening_date: clinicOpeningDate || "",
      total_amount: totalAmount || 0,
      paid_amount: advanceAmount || 0,
      pending_amount: pendingAmount || 0,
      status: "Waiting",
      order_status: "Waiting",
      track: "",
      logistic: logisticType || "",
      logistic_status: "Waiting",
      payment: "",
      pay_sts: formData.freightDetails,
      read_sts: "unread",
      aread: "unread",
      lread: "unread",
      pread: "unread",
      lg_sts: "unread",
      transportation: logisticType || "",
      order_date: currentDate,
      ship_date: "",
      delivery_date: "",
      cmpstate: totalPointsAmount,
      return_type: 1,
    };

    const ordData = items.map((item, index) => {
      const productPrice = calculatePriceAfterDiscount(item);
      const discountedPrice = productPrice;

      return {
        orderid: orderId[0],
        id: generateUniqueId(),
        product_name: item.name,
        suction: item.suction || "Not Applicable",
        product_price: productPrice || 0,
        product_image: item.image || "",
        qty: item.quantity,
        discount: 0,
        dprice: discountedPrice || 0,
        color: item.color || "",
        product_code: item.code,
        specification: item.remarks || "",
        remarks: index === 0 ? specs : "",
        status: item.package ? item.package : "Not Applicable",
      };
    });

    const loadingToastId = toast.loading("Submitting order details...");

    const postOrderDetails = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/add_order_details`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(addOrderDetails),
          }
        );

        const data = await response.json();
        if (response.ok) {
          return data;
        } else {
          throw new Error(data.message || "Failed to submit order details");
        }
      } catch (error) {
        console.error("Error posting order details:", error);
        throw error; 
      }
    };

    const postOrderFormData = async () => {
      try {
        const formData = new FormData();
        formData.append("pay_id", payId);
        formData.append("order_id", orderId[0]);
        formData.append("file", file);
        const response = await fetch(
          `${BASE_URL}/upload_receipt`,
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();
        if (response.ok) {
          // console.log("Order FormData API Response:", data);
          return data;
        } else {
          throw new Error(data.message || "Failed to submit order form data");
        }
      } catch (error) {
        console.error("Error posting order form data:", error);
        throw error; // Re-throw to handle in the main try-catch
      }
    };

    // Function to post to the third API (for order items)
    const postOrderItems = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/add_order`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ items: ordData, specs }),
          }
        );

        const data = await response.json();
        if (response.ok) {
          // console.log("Order Items API Response:", data);
          return data;
        } else {
          throw new Error(data.message || "Failed to submit order items");
        }
      } catch (error) {
        console.error("Error posting order items:", error);
        throw error; // Re-throw to handle in the main try-catch
      }
    };

    const postSequenceId = async () => {
      const body = {
        sequence_id: sequenceIds,
        order_id: orderId[0],
      };
      //  console.log("body",body);

      try {
        const response = await fetch(
          `${BASE_URL}/sequence`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        );

        const data = await response.json();
        if (response.ok) {
          return data;
        } else {
          throw new Error(data.message || "Failed to submit order items");
        }
      } catch (error) {
        console.error("Error posting order items:", error);
        throw error; 
      }
    };

    try {
      let seqResult = { success: true };
      if (employeeId !== 8) {
        seqResult = await postSequenceId();
      }

      if (seqResult && seqResult.success) {
        const [orderDetailsResult, orderFormDataResult, orderItemsResult] =
          await Promise.all([
            postOrderDetails(),
            postOrderFormData(),
            postOrderItems(),
          ]);
        const allResultsSuccessful = [
          seqResult,
          orderDetailsResult,
          orderFormDataResult,
          orderItemsResult,
        ].every((result, index) => {
          if (index === 2) {
            return Array.isArray(result);
          }
          return result && result.success;
        });

        if (allResultsSuccessful) {
          toast.success("Order details submitted successfully!", {
            id: loadingToastId,
          });
          setPayId("");
          setOrderId("");
          setFile(null);
          clearCart(); 
        } else {
          toast.success("Order details submitted successfully!", {
            id: loadingToastId,
          });
          localStorage.removeItem("cart");
          clearCart();
          setPayId("");
          setOrderId("");
          setFile(null);
          navigate("/waiting_orders");
        }
      } else {
        toast.error("Lead already exists. Please try different Lead.");
        console.error("postSequenceId failed:", seqResult);
      }
    } catch (error) {
      console.error("Error during API submission:", error);

      toast.error("Lead already exists. Please try different Lead.", {
        id: loadingToastId,
      });
    }
  };

  const calculatePriceAfterDiscount = (item) => {
    const unitPrice = item.sapPrice;
    const discountAmount = (unitPrice * (item.discount || 0)) / 100;
    return unitPrice - discountAmount;
  };

  const calculateTotalOrderValue = () => {
    return items
      .reduce((total, item) => {
        return total + toPostTax(calculatePriceAfterDiscount(item), item.taxcode) * item.quantity;
      }, 0)
      .toFixed(2);
  };

  useEffect(() => {
    const orderValue = calculateTotalOrderValue();
    setInitialOrderValue(orderValue);

    const balanceAmount = (
      parseFloat(orderValue) - parseFloat(formData.advanceAmount || 0)
    ).toFixed(2); 
    setFormData((prevData) => ({
      ...prevData,
      balanceAmount,
    }));
  }, [items, formData.advanceAmount]);

  useEffect(() => {
    setFormData((prevData) => ({
      ...prevData,
      orderValue: initialOrderValue,
    }));
  }, [initialOrderValue]);

  useEffect(() => {
    const cardCode = sessionStorage.getItem("d_code");

    if (matchedDealerState === 'GJ' && matchedMHDealerData) {
      // console.log("mhDealerData", mhDealerData.value[0]);
      setBillingAddress({
        bName: mhDealerData.value[0].CardName,
        bemail: mhDealerData.value[0].EmailAddress,
        bphone: mhDealerData.value[0].Phone1
          ? mhDealerData.value[0].Phone1
          : mhDealerData.value[0].Phone2,
        bcity: mhDealerData.value[0].City,
        bstate: mhDealerData.value[0].BillToState,
        bpincode: mhDealerData.value[0].MailZipCode,
        billing_address: mhDealerData.value[0].Address,
        gstIn: mhDealerData.value[0].BPAddresses?.[0]?.GSTIN || "",
      });
    } else if (cardCode !== "Direct Order") {
      const DealerDetails = async () => {
        try {
          const response = await fetch(
            `${BASE_URL}/dealer?id=${cardCode}`
          );
          const data = await response.json();

          if (data?.value?.length > 0) {
            setBillingAddress({
              bName: data.value[0].CardName,
              bemail: data.value[0].EmailAddress,
              bphone: data.value[0].Phone1
                ? data.value[0].Phone1
                : data.value[0].Phone2,
              bcity: data.value[0].City,
              bstate: data.value[0].BillToState,
              bpincode: data.value[0].MailZipCode,
              billing_address: data.value[0].Address,
              gstIn: data.value[0].BPAddresses?.[0]?.GSTIN || "",
            });
          }
        } catch (error) {
          console.error("Error fetching dealer details:", error);
        }
      };

      DealerDetails();
    } else {
      console.error("Dealer not present: Direct Order");
    }
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  useEffect(() => {
    const fetchLeads = async () => {
      const empName = sessionStorage.getItem("sales_person");
      if (!empName) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const userRole = sessionStorage.getItem("role");

        if (userRole === "coordinator") {
          const empIdResponse = await fetch(
            `${BASE_URL}/sales_employee_id/?name=${empName}`
          );
          const empIdData = await empIdResponse.json();
          const idToUse = empIdData.id;

          if (idToUse) {
            const leadsResponse = await fetch(
              `${BASE_URL}/open_leads`
            );
            const leadsData = await leadsResponse.json();

            if (leadsData.value.length > 0) {
              const filteredLeads = leadsData.value.filter(
                (lead) => lead.SalesOpportunities.DataOwnershipfield === idToUse
              );
              setleads(filteredLeads);

              if (filteredLeads.length === 0) {
                setErrorMessage(
                  `No leads found for the sales employee ${empName}.`
                );
              }
            } else {
              setErrorMessage("No leads found for the sales employee.");
            }
          } else {
            setErrorMessage(`No employee found with the name ${empName}.`);
          }
        } else {
          const empIdResponse = await fetch(
            `${BASE_URL}/sales_employee_id/?name=${empName}`
          );
          const empIdData = await empIdResponse.json();
          const idToUse = empIdData.id;

          if (idToUse) {
            const salesEmpCodeResponse = await fetch(
              `${BASE_URL}/salesEmpCode?id=${idToUse}`
            );
            const salesEmpCodeData = await salesEmpCodeResponse.json();
            const salesEmpCode = salesEmpCodeData.SalesEmpCode;

            if (salesEmpCode) {
              const leadsResponse = await fetch(
                `${BASE_URL}/open_leads`
              );
              const leadsData = await leadsResponse.json();

              if (leadsData.value.length > 0) {
                const filteredLeads = leadsData.value.filter(
                  (lead) => lead.SalesOpportunities.SalesPerson === salesEmpCode
                );
                setleads(filteredLeads);

                if (filteredLeads.length === 0) {
                  setErrorMessage(
                    `No leads found for the sales employee ${empName}.`
                  );
                }
              } else {
                setErrorMessage("No leads found for the sales employee.");
              }
            } else {
              setErrorMessage("Sales employee code could not be retrieved.");
            }
          } else {
            setErrorMessage(`No employee found with the name ${empName}.`);
          }
        }
      } catch (error) {
        console.error("Error fetching leads:", error);
        setErrorMessage("An error occurred while fetching leads.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeads();
  }, []);

  const indexOfLastLead = currentPage * leadsPerPage;
  const indexOfFirstLead = indexOfLastLead - leadsPerPage;
  const filteredLeads = leads.filter((lead) => {
    const cardName = lead.BusinessPartners?.CardName || "";
    const cellular = lead.BusinessPartners?.Cellular || "";
    const city = lead.BusinessPartners?.City || "";

    return (
      cardName.toLowerCase().includes(searchLeadTerm.toLowerCase()) ||
      cellular.toLowerCase().includes(searchLeadTerm.toLowerCase()) ||
      city.toLowerCase().includes(searchLeadTerm.toLowerCase())
    );
  });
  const currentLeads = filteredLeads.slice(indexOfFirstLead, indexOfLastLead);

  const handleLeadSearch = (e) => {
    const value = e.target.value;
    setSearchLeadTerm(value);
    // console.log("value",value);
    setCurrentPage(1);
  };

  const nextPage = () => {
    if (currentPage < Math.ceil(leads.length / leadsPerPage)) {
      setCurrentPage(currentPage + 1);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCheckboxChange = (lead) => {
    // console.log("Lead:", lead);
    if (!lead || !lead.BusinessPartners) {
      console.error("Invalid lead object");
      return;
    }

    setSelectedLeads([lead]);
    setShippingAddress({
      customerName: lead.BusinessPartners.CardName || "",
      phone: lead.BusinessPartners.Cellular || "",
      email: lead.BusinessPartners.EmailAddress || "",
      city: lead.BusinessPartners.City || "",
      state: lead.BusinessPartners.ShipToState || "",
      pincode: lead.BusinessPartners.ZipCode || "",
      shipping_address: lead.BusinessPartners.Address,
    });
  };

  const handleAddressSelect = () => {
    if (selectedAddress) {
      setShippingAddress({
        ...shippingAddress,
        customerName: selectedAddress.AddressName,
        email: businessPartner.EmailAddress, // Keep the existing email if it's not part of the address
        phone: shippingAddress.phone,
        city: selectedAddress.City,
        state: selectedAddress.State,
        pincode: selectedAddress.ZipCode,
        shipping_address: `${selectedAddress.Street}, ${selectedAddress.City}, ${selectedAddress.State}, ${selectedAddress.ZipCode}`,
      });
    }
    setIsModalVisible(false);
  };

  const filteredAddresses = businessPartner?.BPAddresses
    ? businessPartner.BPAddresses.filter((address) =>
        address.AddressName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div
      className={`sales-dashboard ${
        isSidebarOpen ? "sidebar-open" : "sidebar-closed"
      }`}
    >
      <div>
        <NotificationButton />
      </div>
      <Sidebar />
      <div className="new-order-main-content">
        <div className="header" style={{ marginTop: "-20px" }}>
          <h1
            className="company-name1"
            style={{
              borderRadius: "8px",
              position: "relative",
              top: "-7px",
              left: "0px",
            }}
          >
            Order Details
          </h1>
        </div>
        <div className="maintable">
          <h2>Order Summary</h2>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Unit Price (incl. GST)</th>
                <th>Quantity</th>
                <th>Discount</th>
                <th>After Discount (incl. GST)</th>
                <th>Total (incl. GST)</th>
                <th>Color</th>
                <th>Specification</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const hasWosonTanda = items.some(i => i.code === 'ATC/WOS/001');
                const isDistillerWithDiscount = item.code === 'STE 404' && hasWosonTanda && item.discount > 0;
                
                return (
                <tr key={item.id}>
                  <td>{item.itemCode ? item.itemCode : item.code}</td>
                  <td>{item.name}</td>
                  <td>{formatCurrency(toPostTax(item.sapPrice, item.taxcode))}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <input
                      type="number"
                      className="rounded-input"
                      value={item.discount}
                      onChange={(e) =>
                        handleDiscountChange(index, e.target.value)
                      }
                      placeholder="0"
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={isDistillerWithDiscount}
                      style={isDistillerWithDiscount ? {backgroundColor: '#f0f0f0', cursor: 'not-allowed'} : {}}
                    />
                    <span style={{fontSize: '12px', marginLeft: '5px'}}>%</span>
                  </td>

                  <td>
                    {formatCurrency(
                      toPostTax(calculatePriceAfterDiscount(item), item.taxcode).toFixed(2)
                    )}
                  </td>
                  <td>
                    {formatCurrency((toPostTax(calculatePriceAfterDiscount(item), item.taxcode) * item.quantity).toFixed(2))}
                  </td>
                  <td>{item.color || "None"}</td>
                  <td>{item.remarks}</td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="order-details-form" style={{ marginBottom: "18px" }}>
          <div className="maintable">
            <h3 style={{ position: "relative" }}>
              Leads Associated with{" "}
              {sessionStorage.getItem("sales_person").toUpperCase()}
            </h3>

            {isLoading ? (
              <p
                className="loader31"
                style={{ position: "relative", top: "-17px", left: "160%" }}
              ></p>
            ) : leads.length > 0 ? (
              <>
                {/* Search bar */}
                <div style={{ marginBottom: "15px" }}>
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchLeadTerm}
                    onChange={handleLeadSearch}
                    style={{
                      padding: "8px",
                      width: "100%",
                      boxSizing: "border-box",
                      fontSize: "16px",
                      borderRadius: "5px",
                      border: "1px solid #ccc",
                    }}
                  />
                </div>
                <h4 className="showingleadscount">
                  Showing{" "}
                  <span style={{ fontWeight: "700" }}>{leads.length}</span>{" "}
                  leads
                </h4>
                <table
                  className="tabNewOrd"
                  style={{ width: "100%", marginTop: "-15px" }}
                >
                  <thead>
                    <tr>
                      <th>Select</th>
                      <th>ID</th>
                      <th>Opportunity Name</th>
                      <th>Phone Number</th>
                      <th>City</th>
                      <th>Total Price</th>
                      <th>Start Date</th>
                      <th>Predicted Closing Date</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <TransitionGroup component="tbody">
                    {currentLeads.map((lead, index) => (
                      <CSSTransition
                        key={index}
                        timeout={500}
                        classNames="fade"
                      >
                        <tr onClick={() => handleCheckboxChange(lead)}>
                          <td>
                            <input
                              type="radio"
                              required
                              checked={selectedLeads[0] === lead}
                              onChange={() => handleCheckboxChange(lead)}
                            />
                          </td>
                          <td>{lead.SalesOpportunities.SequentialNo}</td>
                          <td>{lead.BusinessPartners.CardName}</td>
                          <td>{lead.BusinessPartners.Cellular}</td>
                          <td>{lead.BusinessPartners.City}</td>
                          <td>{lead.SalesOpportunities.MaxLocalTotal}</td>
                          <td>{lead.SalesOpportunities.StartDate}</td>
                          <td>
                            {lead.SalesOpportunities.PredictedClosingDate}
                          </td>
                          <td>{lead.SalesOpportunities.Remarks}</td>
                        </tr>
                      </CSSTransition>
                    ))}
                  </TransitionGroup>
                </table>
                <span className="didntfindlead" onClick={openModal}>
                  Didn't find Lead?
                </span>
                <div>
                  <button
                    className="continue-button1"
                    onClick={prevPage}
                    style={{ borderRadius: "50px" }}
                    disabled={currentPage === 1}
                  >
                    Prev
                  </button>
                  <button
                    className="continue-button1"
                    style={{ marginLeft: "15px", borderRadius: "50px" }}
                    onClick={nextPage}
                    disabled={
                      currentPage >= Math.ceil(leads.length / leadsPerPage)
                    }
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <p style={{ position: "relative", top: "-7px", left: "95%" }}>
                {errorMessage ? (
                  <>
                    <span style={{ fontWeight: 550, color: "red" }}>
                      {errorMessage}
                    </span>
                    <br />
                    <span
                      style={{
                        position: "relative",
                        left: "30%",
                        color: "blue",
                        fontWeight: "550",
                        cursor: "Pointer",
                      }}
                      onClick={openModal}
                    >
                      Add Quick Lead?
                    </span>
                  </>
                ) : (
                  <span style={{ fontWeight: 550, color: "blue" }}>
                    No leads found. Please try again later.
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="order-details-form">
            <div className="form-group">
              <label>Order Value (incl. GST)</label>
              <input
                type="number"
                name="orderValue"
                value={parseFloat(formData.orderValue).toFixed(2)}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Advance Amount</label>
              <input
                type="number"
                name="advanceAmount"
                value={formData.advanceAmount}
                onChange={handleChange}
                required
              />
              {advanceErrorMessage && (
                <span className="error" style={{ color: "red" }}>
                  {advanceErrorMessage}
                </span>
              )}
            </div>
            <div className="form-group">
              <label>Balance Amount</label>
              <input
                type="number"
                name="balanceAmount"
                value={formData.balanceAmount}
                readOnly
              />
            </div>
            <div className="form-group">
              <label>
                Expected Dispatch Date <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="date"
                required
                name="expectedDispatchDate"
                value={formData.expectedDispatchDate}
                onChange={handleChange}
                min={
                  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                    .toISOString()
                    .split("T")[0]
                }
              />
            </div>
            <div className="form-group">
              <label>
                Freight Details <span style={{ color: "red" }}>*</span>{" "}
              </label>
              <br />
              <div className="radio-buttons">
                <div>
                  <input
                    type="radio"
                    required
                    style={{
                      top: "-3px",
                      position: "relative",
                      marginRight: "10px",
                    }}
                    id="to-pay"
                    name="freightDetails"
                    value="TO PAY"
                    checked={formData.freightDetails === "TO PAY"}
                    onChange={handleChange}
                  />
                  <label htmlFor="to-pay">
                    <Bank style={{ marginRight: "8px" }} />
                    To Pay
                  </label>
                </div>
                <div>
                  <input
                    required
                    type="radio"
                    id="paid-basis"
                    name="freightDetails"
                    style={{
                      top: "-3px",
                      position: "relative",
                      marginRight: "10px",
                    }}
                    value="PAID"
                    checked={formData.freightDetails === "PAID"}
                    onChange={handleChange}
                  />
                  <label htmlFor="paid-basis">
                    <Bank2 style={{ marginRight: "8px" }} />
                    Paid Basis
                  </label>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>
                Logistic Type <span style={{ color: "red" }}>*</span>
              </label>
              <br />
              <div className="radio-buttons">
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <input
                      type="radio"
                      required
                      style={{ top: "-3px", position: "relative" }}
                      name="logisticType"
                      value="By Road"
                      checked={formData.logisticType === "By Road"}
                      onChange={handleChange}
                      id="by-road"
                    />
                    <label
                      htmlFor="by-road"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginLeft: "8px",
                      }}
                    >
                      <Truck style={{ marginRight: "8px" }} /> By Road
                    </label>
                  </div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <input
                      type="radio"
                      required
                      name="logisticType"
                      value="By Train"
                      checked={formData.logisticType === "By Train"}
                      onChange={handleChange}
                      style={{
                        marginLeft: "16px",
                        top: "-6px",
                        position: "relative",
                      }}
                      id="by-train"
                    />
                    <label
                      htmlFor="by-train"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginLeft: "8px",
                        top: "-4px",
                        position: "relative",
                      }}
                    >
                      <TrainFront style={{ marginRight: "8px" }} /> By Train
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Clinic Opening Date (Optional)</label>
              <input
                type="date"
                name="clinicOpeningDate"
                value={formData.clinicOpeningDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="form-group">
              <label>
                Payment Mode <span style={{ color: "red" }}>*</span>
              </label>
              <select
                name="paymentMode"
                required
                value={formData.paymentMode}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Doctor">offline</option>
              </select>
            </div>
            {sessionStorage.getItem("d_code") === "Direct Order" && (
              <div className="form-group">
                <label>
                  Select Doctor or Company{" "}
                  <span style={{ color: "red" }}>*</span>
                </label>
                <select
                  name="doctorOrCompany"
                  required
                  value={formData.doctorOrCompany}
                  onChange={handleDoctorOrCompanyChange}
                >
                  <option value="">Select</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Company">Company</option>
                </select>
              </div>
            )}
            {formErrors.paymentMode && (
              <span style={{ color: "red" }}>{formErrors.paymentMode}</span>
            )}
            <div className="form-group">
              <label htmlFor="payId">
                Transaction ID <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                id="payId"
                value={payId}
                onChange={(e) => setPayId(e.target.value)}
                maxLength={12}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="payRcpt">
                Receipt <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="file"
                required
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>
            {formData.doctorOrCompany && (
              <>
                {formData.doctorOrCompany === "Company" && (
                  <div className="form-group">
                    <label>GST Number</label>
                    <input
                      required
                      type="text"
                      name="gstNumber"
                      value={
                        sessionStorage.getItem("d_code") === "Direct Order"
                          ? formData.gstNumber
                          : billingAddress.gstIn || formData.gstNumber
                      }
                      onChange={handleChange}
                    />
                  </div>
                )}
              </>
            )}
            <div className="form-group">
              <label>Customer Ref. No (Optional)</label>
              <input
                type="text"
                name="customerRefNo"
                value={formData.customerRefNo}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="shipping-address-section">
            <h2>Shipping Address </h2>
            <div className="form-group">
              <label>
                Customer Name <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                required
                name="customerName"
                value={shippingAddress.customerName}
                readOnly={employeeId !== 8}
                onChange={(e) => {
                  if (employeeId === 8) {
                    setShippingAddress((prev) => ({
                      ...prev,
                      customerName: e.target.value,
                    }));
                  }
                }}
              />
            </div>
            <div className="form-group">
              <label>
                Email <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="email"
                required
                name="email"
                value={shippingAddress.email}
                onChange={handleShippingChange}
              />
            </div>
            <div className="form-group">
              <label>
                Phone Number <span style={{ color: "red" }}>* </span>{" "}
                <span>(Don't include +91)</span>
              </label>
              <input
                type="text"
                required
                name="phone"
                value={shippingAddress.phone}
                onChange={(e) => {
                  const { name, value } = e.target;
                  if (/^\d{0,10}$/.test(value)) {
                    handleShippingChange(e);
                  }
                }}
                maxLength="10"
                readOnly={employeeId !== 8}
              />
              {shippingAddress.phone && shippingAddress.phone.length !== 10 && (
                <span style={{ color: "red" }}>
                  Phone number must be exactly 10 digits.
                </span>
              )}
            </div>

            <Modal
              style={{ top: "55px" }}
              className="address-modal-for-order"
              title={null}
              open={isModalVisible}
              onOk={handleAddressSelect}
              onCancel={() => setIsModalVisible(false)}
              footer={null}
            >
              {/* Title and Search Bar in a Single Line */}
              <div className="modal-header">
                <h3 className="modal-title">Select Shipping Address</h3>

                <div className="search-container">
                  <i
                    className={`search-icon ${isSearchActive ? "active" : ""}`}
                    style={{ marginLeft: "70px" }}
                    onClick={() => setIsSearchActive(!isSearchActive)}
                  >
                    <FaSearch />
                  </i>

                  {isSearchActive && (
                    <Input
                      placeholder="Search by name"
                      style={{ borderRadius: "20px" }}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                      autoFocus
                    />
                  )}
                </div>
              </div>

              <div className="address-content">
                <Radio.Group
                  className="radio-group"
                  onChange={(e) => setSelectedAddress(e.target.value)}
                >
                  {filteredAddresses.length > 0 ? (
                    filteredAddresses.map((address, index) => (
                      <div key={index} className="address-card">
                        <Radio value={address}>
                          <div>
                            <p>
                              <strong>{address.AddressName}</strong>
                            </p>
                            <p>{address.Street}</p>
                            <p>
                              {address.City}, {address.State}, {address.ZipCode}
                            </p>
                            <p>{address.Country}</p>
                            <p>Email: {businessPartner.EmailAddress}</p>
                          </div>
                        </Radio>
                      </div>
                    ))
                  ) : (
                    <p>No addresses found.</p>
                  )}
                </Radio.Group>
              </div>

              <div className="modal-footer">
                <Button key="cancel" onClick={() => setIsModalVisible(false)}>
                  Cancel
                </Button>
                <Button
                  key="submit"
                  type="primary"
                  onClick={handleAddressSelect}
                  disabled={!selectedAddress}
                >
                  Select
                </Button>
              </div>
            </Modal>
            <div className="form-group">
              <label>
                City <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                required
                name="city"
                value={shippingAddress.city}
                onChange={handleShippingChange}
              />
            </div>
            <div className="form-group">
              <label>
                State <span style={{ color: "red" }}>*</span>
              </label>
              <select
                name="state"
                value={shippingAddress.state}
                onChange={handleShippingChange}
              >
                <option value="">Select State</option>
                <option value="AN">Andaman and Nicobar Islands</option>
                <option value="AP">Andhra Pradesh</option>
                <option value="AR">Arunachal Pradesh</option>
                <option value="AS">Assam</option>
                <option value="BR">Bihar</option>
                <option value="CG">Chhattisgarh</option>
                <option value="CH">Chandigarh</option>
                <option value="DD">Daman and Diu</option>
                <option value="DL">Delhi</option>
                <option value="DN">Dadra and Nagar Haveli</option>
                <option value="GA">Goa</option>
                <option value="GJ">Gujarat</option>
                <option value="HR">Haryana</option>
                <option value="HP">Himachal Pradesh</option>
                <option value="JK">Jammu and Kashmir</option>
                <option value="JH">Jharkhand</option>
                <option value="KT">Karnataka</option>
                <option value="KL">Kerala</option>
                <option value="LD">Lakshadweep</option>
                <option value="MP">Madhya Pradesh</option>
                <option value="MH">Maharashtra</option>
                <option value="MN">Manipur</option>
                <option value="ML">Meghalaya</option>
                <option value="MZ">Mizoram</option>
                <option value="NL">Nagaland</option>
                <option value="NP">Nepal</option>
                <option value="OD">Odisha</option>
                <option value="PN">Punjab</option>
                <option value="PY">Puducherry</option>
                <option value="RJ">Rajasthan</option>
                <option value="SK">Sikkim</option>
                <option value="TN">Tamil Nadu</option>
                <option value="TG">Telangana</option>
                <option value="TR">Tripura</option>
                <option value="UK">Uttarakhand</option>
                <option value="UP">Uttar Pradesh</option>
                <option value="WB">West Bengal</option>
                {/* Add more states as needed */}
              </select>
            </div>
            <div className="form-group">
              <label>
                Pincode <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="pincode"
                value={shippingAddress.pincode}
                onChange={handleShippingChange}
              />
            </div>
            <div className="form-group">
              <label>
                Shipping Address <span style={{ color: "red" }}>*</span>
                <input
                  type="text"
                  name="shipping_address"
                  value={shippingAddress.shipping_address}
                  onChange={handleShippingChange}
                  maxLength="99"
                />
              </label>
            </div>
          </div>
          <div className="billing-address-section">
            <h2>Billing Address</h2>
            <div className="form-group">
              <label>
                Customer Name <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="bName"
                value={billingAddress.bName}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bName !== ""
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                Email <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="email"
                name="bemail"
                value={billingAddress.bemail}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bemail !== ""
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                Phone Number <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="bphone"
                value={billingAddress.bphone}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bphone !== null
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                City <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="bcity"
                value={billingAddress.bcity}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bcity !== ""
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                State <span style={{ color: "red" }}>*</span>
              </label>
              <select
                name="bstate"
                value={billingAddress.bstate}
                onChange={handleBillingChange}
                disabled={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bstate !== ""
                }
                required
              >
                <option value="">Select State</option>
                <option value="AN">Andaman and Nicobar Islands</option>
                <option value="AP">Andhra Pradesh</option>
                <option value="AR">Arunachal Pradesh</option>
                <option value="AS">Assam</option>
                <option value="BR">Bihar</option>
                <option value="CG">Chhattisgarh</option>
                <option value="CH">Chandigarh</option>
                <option value="DD">Daman and Diu</option>
                <option value="DL">Delhi</option>
                <option value="DN">Dadra and Nagar Haveli</option>
                <option value="GA">Goa</option>
                <option value="GJ">Gujarat</option>
                <option value="HR">Haryana</option>
                <option value="HP">Himachal Pradesh</option>
                <option value="JK">Jammu and Kashmir</option>
                <option value="JH">Jharkhand</option>
                <option value="KT">Karnataka</option>
                <option value="KL">Kerala</option>
                <option value="LD">Lakshadweep</option>
                <option value="MP">Madhya Pradesh</option>
                <option value="MH">Maharashtra</option>
                <option value="MN">Manipur</option>
                <option value="ML">Meghalaya</option>
                <option value="MZ">Mizoram</option>
                <option value="NL">Nagaland</option>
                <option value="NP">Nepal</option>
                <option value="OD">Odisha</option>
                <option value="PN">Punjab</option>
                <option value="PY">Puducherry</option>
                <option value="RJ">Rajasthan</option>
                <option value="SK">Sikkim</option>
                <option value="TN">Tamil Nadu</option>
                <option value="TG">Telangana</option>
                <option value="TR">Tripura</option>
                <option value="UK">Uttarakhand</option>
                <option value="UP">Uttar Pradesh</option>
                <option value="WB">West Bengal</option>
              </select>
            </div>
            <div className="form-group">
              <label>
                Pincode <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="bpincode"
                value={billingAddress.bpincode}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.bpincode !== ""
                }
                required
              />
            </div>
            <div className="form-group">
              <label>
                Billing Address <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                name="billing_address"
                value={billingAddress.billing_address}
                onChange={handleBillingChange}
                readOnly={
                  sessionStorage.getItem("d_code") !== "Direct Order" &&
                  billingAddress.billing_address !== ""
                }
                required
              />
            </div>
          </div>
          <button type="submit" className="su1">
            <div className="svg-wrapper-1">
              <div className="svg-wrapper">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                >
                  <path fill="none" d="M0 0h24v24H0z"></path>
                  <path
                    fill="currentColor"
                    d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z"
                  ></path>
                </svg>
              </div>
            </div>
            <span>Submit</span>
          </button>
        </form>
      </div>
      <div className="enterlead-new-modal">
        {newModal && (
          <div id="lead2" className="enterlead">
            <span className="close-times" onClick={closeModal}>
              &times;
            </span>
            <EnterLeadsModal onClose={closeModal} />
          </div>
        )}
      </div>
    </div>
  );
};
export default NewOrderForm;
