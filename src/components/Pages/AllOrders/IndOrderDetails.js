import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import Sidebar from "../../Sidebar/Sidebar";
import { ExternalLink, Info, AlertTriangle, Upload, X } from "react-feather";
import NotificationButton from "../../../Notification/NotificationButton";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import "../AllOrders/IndOrderDetails.css"; // Import the CSS file
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faCheck,
  faCogs,
  faTruck,
  faBoxOpen,
  faWrench,
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-hot-toast";
import { toPostTax, getGstRate } from "../../../utils/taxHelper";
import PaymentUpdateModal from "../../Products/PaymentUpdateModal";
import { BASE_URL } from '../../../config/apiConfig';

let taxCodeCache = {};

const progressMapping = {
  "Order Placed": 18,
  "Confirm": 34,
  "In Production": 51,
  "Dispatched": 67,
  "Delivered": 83,
  "Installation Completed": 100,
};


const statusSequence = [
  "Order Placed",
  "Confirm",
  "In Production",
  "Dispatched",
  "Delivered",
  "Installation Completed",
];

const statusMapping = {
  "Order Placed": "Order Placed",
  "Advance Received": "Confirm",
  "Job Card Issued": "In Production",
  "Dispatched": "Dispatched",
  "Delivered": "Delivered",
  "Installation Completed": "Installation Completed",
};

const iconMapping = {
  "Order Placed": faShoppingCart,
  "Confirm": faCheck,
  "In Production": faCogs,
  "Dispatched": faTruck,
  "Delivered": faBoxOpen,
  "Installation Completed": faWrench,
};

const IndOrderDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const sapOrderNumber = location.state?.sapOrderNumber;
  const sapPaymentData = location.state?.sapPaymentData;
  const [orderDetails, setOrderDetails] = useState(null);
  const [productDetails, setProductDetails] = useState([]);
  const [error, setError] = useState(null);
  const { isSidebarOpen } = useSidebar();
  const [receiptDetails, setReceiptDetails] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [orderStatus, setOrderStatus] = useState("");
  const [sapProducts, setSapProducts] = useState([]);
  const [sapOrderData, setSapOrderData] = useState(null);
  const [mysqlOrderId, setMysqlOrderId] = useState(null);
  const [hoveredAdvance, setHoveredAdvance] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showReuploadModal, setShowReuploadModal] = useState(false);
  const [reuploadPayId, setReuploadPayId] = useState("");
  const [reuploadFile, setReuploadFile] = useState(null);
  const [isReuploading, setIsReuploading] = useState(false);
  const fileInputRef = useRef(null);
  const [rejectedPaymentUpdate, setRejectedPaymentUpdate] = useState(null);
  const [showPaymentUpdateModal, setShowPaymentUpdateModal] = useState(false);

  const baseURL =
    "https://chesadentalcare.com/possystem/admin/admin/uploads/receipt/";

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const orderResponse = await axios.get(
          `${BASE_URL}/order_detail/?id=${id}`
        );
        console.log("Order Details:", orderResponse.data);
        setOrderDetails(orderResponse.data);
        setMysqlOrderId(orderResponse.data[0]?.id);
        const mappedStatus = statusMapping[orderResponse.data[0].status];
        console.log("Mapped Status:", mappedStatus);
        setOrderStatus(mappedStatus);
      } catch (error) {
        console.error("Error fetching order details:", error);
        setError(`Error fetching order details: ${error.message}`);
      }
    };
    const fetchProductDetails = async () => {
      try {
        const productResponse = await axios.get(
          `${BASE_URL}/idv_update?id=${id}`
        );
        setProductDetails(productResponse.data);
        console.log(productDetails)
      } catch (error) {
        console.error("Error fetching product details:", error);
        setError(`Error fetching product details: ${error.message}`);
      }
    };
    const fetchSapProducts = async () => {
      if (!sapOrderNumber) {
        console.warn("No SAP OrderNumber provided in state");
        return;
      }
      try {
        const sapResponse = await axios.get(
          `${BASE_URL}/fetch_order_by_docnum/${sapOrderNumber}`
        );
        console.log("SAP Order Data:", sapResponse.data);
        setSapOrderData(sapResponse.data);

        // SAP status (U_SBSTYP) is the source of truth — override MySQL status
        if (sapResponse.data.U_SBSTYP) {
          const sapMappedStatus = statusMapping[sapResponse.data.U_SBSTYP];
          if (sapMappedStatus) {
            console.log("SAP Status Override:", sapResponse.data.U_SBSTYP, "->", sapMappedStatus);
            setOrderStatus(sapMappedStatus);
          }
        }

        if (sapResponse.data && sapResponse.data.DocumentLines) {
          const documentLines = sapResponse.data.DocumentLines.map(line => {
            // Use SAP's own tax calculations directly — they are authoritative
            const lineTotal = line.LineTotal || 0;
            const taxAmount = line.TaxTotal || 0;
            const linePriceAfterTax = line.GrossTotal || (lineTotal + taxAmount);
            const taxPercentage = line.TaxPercentagePerRow || 0;

            return {
              ItemCode: line.ItemCode,
              ItemDescription: line.ItemDescription,
              Quantity: line.Quantity,
              LinePrice: lineTotal,
              TaxCode: line.TaxCode,
              TaxPercentage: taxPercentage,
              TaxAmount: taxAmount,
              LinePriceAfterTax: linePriceAfterTax,
              Color: line.U_SBS_COLOR
            };
          });
          setSapProducts(documentLines);
          console.log("Processed Document Lines:", documentLines);
        }
      } catch (error) {
        console.error("Error fetching SAP order:", error);
      }
    };

    // Load product catalog first (for taxcode lookup), then fetch everything else
    const loadAndFetch = async () => {
      if (Object.keys(taxCodeCache).length === 0) {
        try {
          const res = await fetch(`${BASE_URL}/products_all`);
          const products = await res.json();
          products.forEach(p => { taxCodeCache[p.code] = p.taxcode; });
        } catch (err) {
          console.error('Error fetching product catalog:', err);
        }
      }
      fetchOrderDetails();
      fetchProductDetails();
      fetchSapProducts();
    };
    loadAndFetch();
  }, [id, sapOrderNumber]);

  // Real-time polling: refresh order status every 30s
  useEffect(() => {
    const pollStatus = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/order_detail/?id=${id}`
        );
        if (res.data && res.data.length > 0) {
          setOrderDetails(res.data);
          const mapped = statusMapping[res.data[0].status];
          if (mapped && mapped !== orderStatus) {
            setOrderStatus(mapped);
          }
        }
      } catch (_) { /* silent */ }
    };
    const interval = setInterval(pollStatus, 30000);
    return () => clearInterval(interval);
  }, [id, orderStatus]);

  // Check payment status for rejection
  useEffect(() => {
    const checkPaymentStatus = async () => {
      try {
        const orderId = mysqlOrderId || id;
        const response = await axios.get(
          `${BASE_URL}/order_receipt/?id=${orderId}`
        );
        if (response.data && response.data.length > 0) {
          const receipt = response.data[0];
          if (receipt.payment_status === "rejected") {
            setPaymentStatus("rejected");
            setRejectionReason(receipt.rejection_reason || "No reason provided");
          } else {
            setPaymentStatus(receipt.payment_status || "pending");
          }
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      }
    };
    checkPaymentStatus();
  }, [id, mysqlOrderId]);

  // Check for rejected payment updates
  useEffect(() => {
    const checkRejectedPaymentUpdates = async () => {
      try {
        const orderId = mysqlOrderId || id;
        const response = await axios.get(
          `${BASE_URL}/payment-updates/order/${orderId}`
        );
        if (response.data && response.data.length > 0) {
          const rejected = response.data.find(u => u.status === 'rejected');
          if (rejected) {
            setRejectedPaymentUpdate(rejected);
          }
        }
      } catch (error) {
        console.error("Error checking payment update status:", error);
      }
    };
    checkRejectedPaymentUpdates();
  }, [id, mysqlOrderId]);

  const handleReupload = async () => {
    if (!reuploadPayId.trim()) {
      toast.error("Please enter a Pay ID");
      return;
    }
    setIsReuploading(true);
    try {
      const formData = new FormData();
      formData.append("order_id", mysqlOrderId || id);
      formData.append("pay_id", reuploadPayId);
      if (reuploadFile) {
        formData.append("file", reuploadFile);
      }
      await axios.post(
        `${BASE_URL}/reupload_receipt`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      toast.success("Receipt re-uploaded successfully!");
      setPaymentStatus("pending");
      setRejectionReason("");
      setShowReuploadModal(false);
      setReuploadPayId("");
      setReuploadFile(null);
    } catch (error) {
      toast.error("Failed to re-upload receipt");
      console.error("Reupload error:", error);
    } finally {
      setIsReuploading(false);
    }
  };

  const handleViewReceipt = async () => {
    try {
      const response = await fetch(
        `${BASE_URL}/order_receipt/?id=${mysqlOrderId || id}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      // Assuming the data is an array and you need the first item
      const receipt = data[0];
      if (receipt && receipt.pay_rcpt) {
        const receiptURL = `${baseURL}${receipt.pay_rcpt}`;
        console.log("Receipt URL:", receiptURL);

        setReceiptDetails(receipt);
        setShowReceiptModal(true);
      } else {
        throw new Error("Receipt data is not in the expected format.");
      }
    } catch (error) {
      console.error("Error fetching receipt details:", error);
      setError(`Error fetching receipt details: ${error.message}`);
    }
  };

  const handleCloseReceiptModal = () => {
    setShowReceiptModal(false);
    setReceiptDetails(null);
  };

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!orderDetails || !productDetails.length) {
    return <div>Loading...</div>;
  }

  const { total_amount, paid_amount, pending_amount, shipping_type, log_type } =
    orderDetails[0];
  const { status, specification, remarks } = productDetails[0];
  const allSpecifications = productDetails
    .map((product) => product.specification)
    .filter((spec) => spec)
    .join(", ");
  const allRemarks = productDetails
    .map((product) => product.remarks)
    .filter((remark) => remark)
    .join(", ");

  // Calculate totals from SAP data or DB data with post-tax
  const sapGrandTotal = sapProducts.length > 0
    ? sapProducts.reduce((sum, product) => sum + product.LinePriceAfterTax, 0)
    : null;
  const dbPostTaxTotal = productDetails.reduce((sum, product) => {
    const taxcode = taxCodeCache[product.product_code] || '';
    const preTax = Number(product.product_price) || 0;
    const qty = Number(product.qty) || 1;
    return sum + toPostTax(preTax, taxcode) * qty;
  }, 0);
  const sapDocTotal = sapOrderData ? sapOrderData.DocTotal : null;

  const shippingAddress = {
    doctorName: orderDetails[0].name,
    shipAddress: orderDetails[0].address,
    phone: orderDetails[0].phone,
    email: orderDetails[0].email,
    city: orderDetails[0].city,
    state: orderDetails[0].state,
    pinCode: orderDetails[0].pincode,
  };

  const billingAddress = {
    doctorName: orderDetails[0].bname,
    shipAddress: orderDetails[0].baddress,
    phone: orderDetails[0].bphone,
    email: orderDetails[0].bemail,
    city: orderDetails[0].bcity,
    state: orderDetails[0].bstate,
    pinCode: orderDetails[0].bpincode,
  };

  const deliveryDetails = {
    orderId: orderDetails[0].id,
    logisticPartner: orderDetails[0].logistic,
    logisticId: orderDetails[0].logistic_status,
    orderDate: orderDetails[0].order_date,
    orderExpectedDate: orderDetails[0].expect_date,
    clinicOpeningDate: orderDetails[0].opening_date,
    shippingDate: orderDetails[0].ship_date,
    estimateDeliveryDate: orderDetails[0].delivery_date,
  };

  const handlePrint = () => {
    window.print();
  };

  const viewReceiptUrl = `${BASE_URL}/view_receipt?id=${id}`;

  const getProgressPercentage = () => {
    
    
    const currentIndex = statusSequence.indexOf(orderStatus) === -1 ? 0 : statusSequence.indexOf(orderStatus);
    console.log("Current Index:", currentIndex); // Debugging log
    return ((currentIndex + 1) / statusSequence.length) * 100;
  };

  const getActiveStepIndex = () => {
    const currentPercentage = getProgressPercentage();
    return statusSequence.findIndex(
      (step) => currentPercentage <= progressMapping[step]
    );
  };

  
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) return "N/A";
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
  };

  const activeStep = getActiveStepIndex();

  return (
    <div className={`sales-dashboard ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
      <Sidebar className="sidebar" />
      <div className="ind-page">
        <NotificationButton />

        {/* Page Header */}
        <div className="ind-page-header">
          <div className="ind-page-header-left">
            <h1 className="ind-page-title">Order #{id}</h1>
            <span className="ind-page-date">{orderDetails[0]?.order_date}</span>
          </div>
          <div className="ind-page-header-right">
            <span className={`ind-status-badge ind-status-${(status || "").replace(/\s+/g, "-").toLowerCase()}`}>
              {status || "Unknown"}
            </span>
            <button className="ind-btn ind-btn-outline" onClick={handlePrint}>Print</button>
            <button className="ind-btn ind-btn-primary" onClick={handleViewReceipt}>View Receipt</button>
          </div>
        </div>

        {/* Payment Rejected Banner */}
        {paymentStatus === "rejected" && (
          <div className="ind-rejected-banner">
            <div className="ind-rejected-banner-content">
              <AlertTriangle size={20} />
              <div>
                <strong>Payment Rejected</strong>
                <p>Reason: {rejectionReason}</p>
              </div>
            </div>
            <button className="ind-reupload-btn" onClick={() => setShowReuploadModal(true)}>
              <Upload size={14} /> Re-upload Payment Proof
            </button>
          </div>
        )}

        {/* Payment Update Rejected Banner */}
        {rejectedPaymentUpdate && (
          <div className="ind-rejected-banner">
            <div className="ind-rejected-banner-content">
              <AlertTriangle size={20} />
              <div>
                <strong>Payment Update Rejected</strong>
                <p>Amount: {rejectedPaymentUpdate.amount} | Reason: {rejectedPaymentUpdate.rejection_reason || "No reason provided"}</p>
              </div>
            </div>
            <button className="ind-reupload-btn" onClick={() => setShowPaymentUpdateModal(true)}>
              <Upload size={14} /> Re-upload Payment
            </button>
          </div>
        )}

        {/* Progress Tracker — Horizontal */}
        <div className="ind-card">
          <div className="ind-card-header">
            <h2 className="ind-card-title">Order Tracking</h2>
            <span className="ind-progress-pct">{Math.round(getProgressPercentage())}%</span>
          </div>
          <div className="ind-progress-bar-wrap">
            <div className="ind-progress-bar-bg">
              <div className="ind-progress-bar-fill" style={{ width: `${getProgressPercentage()}%` }} />
            </div>
          </div>
          <div className="ind-timeline-h">
            {statusSequence.map((step, index) => {
              const done = index < activeStep;
              const current = index === activeStep;
              const isLast = index === statusSequence.length - 1;
              return (
                <React.Fragment key={step}>
                  <div className={`ind-tl-h-step ${done ? "done" : ""} ${current ? "current" : ""}`}>
                    <div className={`ind-tl-h-circle ${done ? "done" : ""} ${current ? "current" : ""}`}>
                      <FontAwesomeIcon icon={iconMapping[step]} />
                    </div>
                    <span className="ind-tl-h-name">{step}</span>
                    <span className="ind-tl-h-status">{done ? "Completed" : current ? "In Progress" : "Pending"}</span>
                  </div>
                  {!isLast && <div className={`ind-tl-h-line ${done ? "done" : ""}`} />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="ind-finance-row">
          <div className="ind-finance-card">
            <span className="ind-finance-label">Total (Post-Tax)</span>
            <span className="ind-finance-value">{formatCurrency(sapGrandTotal || (dbPostTaxTotal > 0 ? dbPostTaxTotal : total_amount))}</span>
          </div>
          <div className="ind-finance-card ind-finance-green">
            <span className="ind-finance-label">Advance Paid</span>
            <span className="ind-finance-value"
              onMouseEnter={() => setHoveredAdvance(true)}
              onMouseLeave={() => setHoveredAdvance(false)}
              style={{ position: "relative", cursor: sapPaymentData?.DownPayments ? "pointer" : "default" }}
            >
              {formatCurrency(sapPaymentData ? sapPaymentData.TotalDownPayment : paid_amount)}
              {sapPaymentData?.DownPayments?.length > 0 && <Info size={12} style={{ marginLeft: 4, verticalAlign: "middle" }} />}
              {hoveredAdvance && sapPaymentData?.DownPayments && (
                <div className="ind-tooltip">
                  Payments: {sapPaymentData.DownPayments.map(p => p.toLocaleString()).join(" + ")}
                </div>
              )}
            </span>
          </div>
          <div className="ind-finance-card ind-finance-red">
            <span className="ind-finance-label">Balance</span>
            <span className="ind-finance-value">{formatCurrency(sapPaymentData ? sapPaymentData.PendingAmount : pending_amount)}</span>
          </div>
          <div className="ind-finance-card ind-finance-blue">
            <span className="ind-finance-label">Grand Total</span>
            <span className="ind-finance-value">{formatCurrency(sapDocTotal || (dbPostTaxTotal > 0 ? dbPostTaxTotal : total_amount))}</span>
          </div>
        </div>

        {/* Products Table */}
        <div className="ind-card">
          <h2 className="ind-card-title">Products ({sapProducts.length > 0 ? sapProducts.length : productDetails.length})</h2>
          <div className="ind-table-wrap">
            <table className="ind-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Pre-Tax</th>
                  <th>Tax %</th>
                  <th>Tax Amt</th>
                  <th>Post-Tax</th>
                  <th>Total</th>
                  <th>Color</th>
                </tr>
              </thead>
              <tbody>
                {sapProducts.length > 0 ? sapProducts.map((product, index) => (
                  <tr key={index}>
                    <td className="ind-td-product">{product.ItemDescription}</td>
                    <td>{product.Quantity}</td>
                    <td>{formatCurrency(product.LinePrice / product.Quantity)}</td>
                    <td>{product.TaxPercentage}%</td>
                    <td>{formatCurrency(product.TaxAmount / product.Quantity)}</td>
                    <td>{formatCurrency(product.LinePriceAfterTax / product.Quantity)}</td>
                    <td className="ind-td-total">{formatCurrency(product.LinePriceAfterTax)}</td>
                    <td>{product.Color || "—"}</td>
                  </tr>
                )) : productDetails.map((product, index) => {
                  const taxcode = taxCodeCache[product.product_code] || '';
                  const gstRate = getGstRate(taxcode);
                  const preTax = Number(product.product_price) || 0;
                  const taxAmt = preTax * (gstRate / 100);
                  const postTax = preTax + taxAmt;
                  const qty = Number(product.qty) || 1;
                  return (
                  <tr key={index}>
                    <td className="ind-td-product">{product.product_name}</td>
                    <td>{qty}</td>
                    <td>{formatCurrency(preTax)}</td>
                    <td>{gstRate}%</td>
                    <td>{formatCurrency(taxAmt)}</td>
                    <td>{formatCurrency(postTax)}</td>
                    <td className="ind-td-total">{formatCurrency(postTax * qty)}</td>
                    <td>{product.color || "—"}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Additional Details */}
        <div className="ind-card">
          <h2 className="ind-card-title">Additional Details</h2>
          <div className="ind-detail-grid">
            <div className="ind-detail-item">
              <span className="ind-detail-label">Order Status</span>
              <span className="ind-detail-value">{status}</span>
            </div>
            <div className="ind-detail-item">
              <span className="ind-detail-label">Log Type</span>
              <span className="ind-detail-value">{log_type || "N/A"}</span>
            </div>
            <div className="ind-detail-item ind-detail-full">
              <span className="ind-detail-label">Remarks</span>
              <span className="ind-detail-value">{allRemarks || "N/A"}</span>
            </div>
            <div className="ind-detail-item ind-detail-full">
              <span className="ind-detail-label">Specifications</span>
              <span className="ind-detail-value">{allSpecifications || "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Address & Delivery Cards */}
        <div className="ind-three-col">
          <div className="ind-card">
            <h2 className="ind-card-title">Shipping Address</h2>
            <p className="ind-addr-name">{shippingAddress.doctorName}</p>
            <p className="ind-addr-line">{shippingAddress.shipAddress}</p>
            <p className="ind-addr-line">{shippingAddress.city}, {shippingAddress.state} - {shippingAddress.pinCode}</p>
            <div className="ind-addr-contact">
              <span>{shippingAddress.phone}</span>
              <span>{shippingAddress.email}</span>
            </div>
          </div>
          <div className="ind-card">
            <h2 className="ind-card-title">Billing Address</h2>
            <p className="ind-addr-name">{billingAddress.doctorName}</p>
            <p className="ind-addr-line">{billingAddress.shipAddress}</p>
            <p className="ind-addr-line">{billingAddress.city}, {billingAddress.state} - {billingAddress.pinCode}</p>
            <div className="ind-addr-contact">
              <span>{billingAddress.phone}</span>
              <span>{billingAddress.email}</span>
            </div>
          </div>
          <div className="ind-card">
            <h2 className="ind-card-title">Delivery Details</h2>
            <div className="ind-detail-grid">
              <div className="ind-detail-item"><span className="ind-detail-label">Order Date</span><span className="ind-detail-value">{deliveryDetails.orderDate}</span></div>
              <div className="ind-detail-item"><span className="ind-detail-label">Expected Date</span><span className="ind-detail-value">{deliveryDetails.orderExpectedDate}</span></div>
              <div className="ind-detail-item"><span className="ind-detail-label">Logistic Partner</span><span className="ind-detail-value">{deliveryDetails.logisticPartner || "N/A"}</span></div>
              <div className="ind-detail-item"><span className="ind-detail-label">Tracking ID</span><span className="ind-detail-value">{deliveryDetails.logisticId || "N/A"}</span></div>
              <div className="ind-detail-item"><span className="ind-detail-label">Shipping Date</span><span className="ind-detail-value">{deliveryDetails.shippingDate || "N/A"}</span></div>
              <div className="ind-detail-item"><span className="ind-detail-label">Est. Delivery</span><span className="ind-detail-value">{deliveryDetails.estimateDeliveryDate || "N/A"}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceiptModal && (
        <div className="ind-modal-overlay" onClick={handleCloseReceiptModal}>
          <div className="ind-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ind-modal-header">
              <h3>Payment Receipt</h3>
              <button className="ind-modal-close" onClick={handleCloseReceiptModal}><X size={20} /></button>
            </div>
            <div className="ind-modal-body">
              {receiptDetails?.pay_id && <p className="ind-receipt-payid">Payment ID: {receiptDetails.pay_id}</p>}
              <a href={`${baseURL}${receiptDetails.pay_rcpt}`} target="_blank" rel="noopener noreferrer">
                <img
                  src={`${baseURL}${receiptDetails.pay_rcpt}`}
                  className="ind-receipt-img"
                  alt="Receipt"
                  onError={(e) => (e.target.src = "https://www.ourweigh.co.uk/user/products/sorry-no-image.jpg")}
                />
              </a>
              <p className="ind-receipt-hint">Click image to open full screen</p>
            </div>
          </div>
        </div>
      )}

      {/* Payment Update Modal (for rejected payment update re-upload) */}
      <PaymentUpdateModal
        isOpen={showPaymentUpdateModal}
        onClose={() => {
          setShowPaymentUpdateModal(false);
          setRejectedPaymentUpdate(null);
        }}
        orderId={mysqlOrderId || id}
        orderNumber={sapOrderNumber || id}
      />

      {/* Re-upload Modal */}
      {showReuploadModal && (
        <div className="ind-modal-overlay" onClick={() => { setShowReuploadModal(false); setReuploadPayId(""); setReuploadFile(null); }}>
          <div className="ind-modal ind-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="ind-modal-header">
              <h3>Re-upload Payment Proof</h3>
              <button className="ind-modal-close" onClick={() => { setShowReuploadModal(false); setReuploadPayId(""); setReuploadFile(null); }}><X size={20} /></button>
            </div>
            <div className="ind-modal-body">
              <div className="ind-form-group">
                <label>Pay ID *</label>
                <input type="text" value={reuploadPayId} onChange={(e) => setReuploadPayId(e.target.value)} placeholder="Enter Pay ID" maxLength={12} className="ind-input" />
              </div>
              <div className="ind-form-group">
                <label>Upload New Receipt</label>
                <input type="file" ref={fileInputRef} accept="image/*,application/pdf" onChange={(e) => setReuploadFile(e.target.files[0])} className="ind-input" />
                {reuploadFile && <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Selected: {reuploadFile.name}</p>}
              </div>
              <button className="ind-btn ind-btn-primary ind-btn-block" onClick={handleReupload} disabled={isReuploading}>
                {isReuploading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IndOrderDetails;
