import React, { useState, useEffect } from "react";
import { ExternalLink, X, AlertTriangle } from "react-feather";
import Sidebar from "../../Sidebar/Sidebar";
import "../../Dashboard/Allorders.css";
import Modal from "../../Products/Modal";
import { CheckCircle, AlertCircle, Dribbble, Clock } from "react-feather";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { CheckCircleFill } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import NotificationButton from "../../../Notification/NotificationButton";
import { useAuth } from "../../../ContextAPI/AuthContext";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import noData from "../../Assets/noData.avif"
import axios from "axios";
import { BASE_URL } from '../../../config/apiConfig';

const salesEmpCache = {};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

const WaitingOrders = () => {
  const { isSidebarOpen, toggleSidebar } = useSidebar();
  const [searchTerm, setSearchTerm] = useState("");
  const { user, token } = useAuth();
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPage1, setCurrentPage1] = useState(1);
  const [entriesPerPage] = useState(5);
  const [orders, setOrders] = useState([]);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [orderByOrderDate, setOrderByOrderDate] = useState("asc");
  const [orderByDispatchDate, setOrderByDispatchDate] = useState("asc");
  const [isStatusUpdateModalOpen, setIsStatusUpdateModalOpen] = useState(false);
  const [isDCCreationModalOpen, setIsDCCreationModalOpen] = useState(false);
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const navigate = useNavigate();
  const [authLoading, setAuthLoading] = useState(true);
  const [filterOptions, setFilterOptions] = useState({
    month: "",
    year: "",
    status: "",
  });
  const [rejectedPayments, setRejectedPayments] = useState({});

  const handleOrderDetailsClick = (orderId) => {
    navigate(`/ind-order-details/${orderId}`);
  };

  const handleStatusUpdateClick = (id) => {
    navigate(`/confirmorder/${id}`);
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
    } else {
      setAuthLoading(false);
    }
  }, [user, token, navigate]);

  let username = sessionStorage.getItem("user");

  // Log the exact characters in the username string, including hidden characters
  console.log(`Retrieved Username: [${username}]`);

  // Check for and remove unexpected quotes or spaces
  if (username.startsWith('"') && username.endsWith('"')) {
    username = username.slice(1, -1);
  }

  // Encode the username
  const encodedUsername = encodeURIComponent(username);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);

        // Retrieve sales_person from session storage
        const salesPerson = sessionStorage.getItem("sales_person");
        if (!salesPerson) {
          throw new Error("Sales person not found in session storage");
        }

        const response = await fetch(
          `${BASE_URL}/accounts_waiting_orders`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
        const data = await response.json();
        console.log("Fetched data:", data); // Check fetched data

        // Filter orders where exe_name matches sales_person from session storage
        const filteredOrders = data.filter(
          (order) => order.exe_name === salesPerson
        );
        console.log("Filtered Orders:", filteredOrders);

        const uniqueSalesEmpIds = [
          ...new Set(filteredOrders.map((order) => order.SalesEmp)),
        ];
        console.log("Unique Sales Employee IDs:", uniqueSalesEmpIds);

        const salesEmpMap = {};

        // Fetch each sales employee data separately
        for (const id of uniqueSalesEmpIds) {
          if (id) {
            // Check if ID is defined
            if (salesEmpCache[id]) {
              salesEmpMap[id] = salesEmpCache[id];
            } else {
              const salesEmpResponse = await fetch(
                `${BASE_URL}/sales_emp/${id}`
              );
              if (!salesEmpResponse.ok) {
                throw new Error(
                  `Failed to fetch sales employee data for ID: ${id}`
                );
              }
              const salesEmpData = await salesEmpResponse.json();
              console.log("Fetched sales employee data:", salesEmpData);
              salesEmpMap[id] = salesEmpData.SalesEmpName;
              salesEmpCache[id] = salesEmpData.SalesEmpName; // Cache the data
            }
          } else {
            console.warn(`Sales employee ID is undefined or invalid: ${id}`);
          }
        }

        const ordersWithSalesEmpNames = filteredOrders.map((order) => ({
          ...order,
          salesEmployeeName: salesEmpMap[order.SalesEmp] || "Unknown",
        }));

        console.log(
          "Orders with Sales Employee Names:",
          ordersWithSalesEmpNames
        );
        setOrders(ordersWithSalesEmpNames);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setIsLoading(false);
        setError("Failed to fetch orders. Please try again later.");
      }
    };

    fetchOrders();
  }, []);

  // Check payment rejection status for each order
  useEffect(() => {
    if (orders.length === 0) return;
    const checkRejections = async () => {
      const rejected = {};
      for (const order of orders) {
        try {
          const response = await axios.get(
            `${BASE_URL}/order_receipt/?id=${order.id}`
          );
          if (response.data && response.data.length > 0) {
            const receipt = response.data[0];
            if (receipt.payment_status === "rejected") {
              rejected[order.id] = receipt.rejection_reason || "Payment rejected";
            }
          }
        } catch (err) {
          // skip
        }
      }
      setRejectedPayments(rejected);
    };
    checkRejections();
  }, [orders]);

  if (authLoading) {
    return <div className="loader21"></div>;
  }

  // const handleCloseDCCreationModal = () => {
  //     setIsDCCreationModalOpen(false);
  // };

  // const handleCreateDC = (serialNumber) => {
  //     // Logic to create DC goes here
  //     console.log(`DC created for Order ${selectedOrderNumber} with serial number ${serialNumber}`);
  //     setIsDCCreationModalOpen(false);
  // }

  const handleFilter = (filterOptions) => {
    const { month, year, status, docstatus } = filterOptions;

    let updatedFilteredOrders = orders.slice(); // Create a copy of the original orders

    // Filter orders based on selected month
    if (month) {
      updatedFilteredOrders = updatedFilteredOrders.filter((order) => {
        const orderMonth = parseInt(order.OrderDate.split("-")[1]); // Extract month from "dd-mm-yyyy" format
        return orderMonth === parseInt(month);
      });
    }

    // Filter orders based on selected year
    if (year) {
      updatedFilteredOrders = updatedFilteredOrders.filter((order) => {
        const orderYear = parseInt(order.OrderDate.split("-")[2]); // Extract year from "dd-mm-yyyy" format
        return orderYear === parseInt(year);
      });
    }

    // Filter orders based on selected status
    if (status) {
      updatedFilteredOrders = updatedFilteredOrders.filter(
        (order) => order.OrderStatus === status
      );
    }

    if (docstatus) {
      updatedFilteredOrders = updatedFilteredOrders.filter(
        (order) => order.DocStatus === docstatus
      );
    }

    // console.log(filterOptions);
    console.log(updatedFilteredOrders);

    setFilterOptions(filterOptions); // Update filter options state
    setFilteredOrders(updatedFilteredOrders); // Update filtered orders state
  };

  const handleActionClick = (orderId, orderItems) => {
    setSelectedOrderId(orderId);
    setSelectedOrderItems(orderItems);
    setIsModalOpen(true);
  };

  const handleViewClick = (orderId) => {
    toast.success("Action button clicked");
    setSelectedOrderId(orderId);
    setIsDropdownOpen(!isDropdownOpen); // Toggle dropdown menu
  };

  // const handleUpdateOrderClick = () => {
  //     // Handle update order click
  //     console.log('Update order clicked for order ID:', selectedOrderId);
  // };

  const handleCloseModal = () => {
    setSelectedOrderId(null);
    setSelectedOrderItems([]);
    setIsModalOpen(false);
  };

  // const handleOrderDateSort = () => {
  //     setOrderByOrderDate(orderByOrderDate === 'asc' ? 'desc' : 'asc');
  // };

  const handleDispatchDateSort = () => {
    setOrderByDispatchDate(orderByDispatchDate === "asc" ? "desc" : "asc");
  };

  const sortOrders = (data, orderBy, sortOrder) => {
    return data.slice().sort((a, b) => {
      const dateA = new Date(a[orderBy]);
      const dateB = new Date(b[orderBy]);
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  };

  const groupedOrders = orders.reduce((acc, order) => {
    if (!acc[order.OrderID]) {
      acc[order.OrderID] = [];
    }
    acc[order.OrderID].push(order);
    // console.log(acc);
    return acc;
  }, {});

  const groupedOrders1 = filteredOrders.reduce((acc, order) => {
    if (!acc[order.OrderID]) {
      acc[order.OrderID] = [];
    }
    acc[order.OrderID].push(order);
    // console.log(acc);
    return acc;
  }, {});

  const groupedOrdersArray = Object.values(groupedOrders);
  const groupedOrdersArray1 = Object.values(groupedOrders1);

  const FilteredOrders = groupedOrdersArray.filter((orderGroup) =>
    orderGroup.some(
      (order) =>
        order &&
        order.OrderNumber &&
        order.OrderNumber.toString().includes(searchTerm.toString())
    )
  );

  const FilteredOrders1 = groupedOrdersArray1.filter((orderGroup) =>
    orderGroup.some(
      (order) =>
        order &&
        order.OrderNumber &&
        order.OrderNumber.toString().includes(searchTerm.toString())
    )
  );

  const filteredOrders2 = orders.filter((order) =>
    order.id.toString().includes(searchTerm)
  );

  const sortedOrders = orderByOrderDate
    ? sortOrders(FilteredOrders, "OrderDate", orderByOrderDate)
    : orderByDispatchDate
    ? sortOrders(FilteredOrders, "ExpectedDispatchDate", orderByDispatchDate)
    : FilteredOrders;

  const sortedOrders1 = orderByOrderDate
    ? sortOrders(FilteredOrders1, "OrderDate", orderByOrderDate)
    : orderByDispatchDate
    ? sortOrders(FilteredOrders1, "ExpectedDispatchDate", orderByDispatchDate)
    : FilteredOrders1;

  const indexOfLastEntry = currentPage * entriesPerPage;
  const indexOfFirstEntry = indexOfLastEntry - entriesPerPage;
  const indexOfLastEntry1 = currentPage1 * entriesPerPage;
  const indexOfFirstEntry1 = indexOfLastEntry1 - entriesPerPage;
  const currentEntries1 = sortedOrders1.slice(
    indexOfFirstEntry1,
    indexOfLastEntry1
  );
  const currentEntries = sortedOrders.slice(
    indexOfFirstEntry,
    indexOfLastEntry
  );
  console.log(currentEntries1);
  // const currentEntries1 = sortedOrders1.slice(indexOfFirstEntry1, indexOfLastEntry);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value); // Update search term
    setCurrentPage(1); // Reset current page to 1
  };

  return (
    <>
      <div
        className={`sales-dashboard ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
        style={{ backgroundColor: "rgba(242, 242, 242, 1.97)" }}
      >
        <div>
            <NotificationButton />
        </div>
        <div className="header">
          <h1
            className="company-name1"
            style={{
              position: "relative",
              left: "0px",
              marginTop: "0px",
              margin: "0px",
            }}
          >
            Waiting Orders
          </h1>
          <br />
          <div style={{ position: "relative", right: "5%" }}>
            {/* <ModalWrapper handleFilter={handleFilter} /> */}
          </div>
        </div>
        <Sidebar />
        <div className="main-content" style={{ left: "87%" }}>
          <div
            className="search-bar-container"
            style={{
              position: "relative",
              marginTop: "0px",
            }}
          >
            <input
              type="text"
              placeholder=" Search by OrderNo..."
              className="search-bar"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <X className="clear-icon" onClick={() => setSearchTerm("")} />
            )}
          </div>
          {filterOptions.month || filterOptions.year || filterOptions.status ? (
            <div className="entries-info">
              Showing {orders.length} of {FilteredOrders1.length} entries
            </div>
          ) : (
            <div className="entries-info">
              Showing {orders.length} of {orders.length} entries
            </div>
          )}
          <div className="bordered-table1">
          <table className="bordered-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>
                  {/* <span onClick={handleOrderDateSort}>Order Date</span> */}
                  Order Date
                </th>
                <th>
                  <span onClick={handleDispatchDateSort}>
                    Expected Dispatch Date
                  </span>
                </th>
                <th>Customer Name</th>
                <th>Address</th>
                <th>Dealer name</th>
                <th>Total Amount</th>
                <th>Advance Amount</th>
                <th>Pending Amount</th>
                <th>Order Status</th>
                <th>Order Confirmation</th>
                <th>Action</th>
              </tr>
            </thead>
            {isLoading ? (
              // Render loading skeletons while data is being fetched
              <tbody>
                <br /> <br /> <br />
                <br />
                <div
                  className="loader21"
                  style={{ position: "relative", left: "700%" }}
                ></div>
                <br />
                {/* <div className='load'>Loading...</div><br /> <br /><br /> */}
              </tbody>
            ) : (
              <tbody>
                {filterOptions.month ||
                filterOptions.year ||
                filterOptions.status ? (
                  // Render filtered orders if any filters are applied
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ color: "indigo" }}>{order.id}</td>
                      <td style={{ color: "red" }}>
                        {order.order_date || "N/A"}
                      </td>
                      <td style={{ color: "purple" }}>{order.Expect_Date}</td>
                      <td style={{ color: "darkblue" }}>{order.Name}</td>
                      <td>{order.Address}</td>
                      <td>{order.subdealer}</td>
                      <td>{order.total_amount}</td>
                      <td>{currencyFormatter.format(order.paid_amount)}</td>
                      <td>{order.pending_amount}</td>

                      <td>
                        {order.status === "Delivered" ? (
                          <div className="order-status delivered">
                            <CheckCircle className="success-icon" />
                            Delivered
                          </div>
                        ) : order.status === "Approved For Dispatch" ? (
                          <div className="order-status approved">
                            <span style={{ color: "white" }}>
                              <CheckCircle size={16} />
                              Approved for Dispatch
                            </span>
                          </div>
                        ) : order.status === "Ready For Dispatch" ? (
                          <span style={{ color: "purple" }}>
                            <Clock size={16} />
                            Ready for Dispatch
                          </span>
                        ) : order.status === "Dispatched" ? (
                          <div className="order-status dispatched">
                            <CheckCircleFill className="success-icon1" />
                            Dispatched
                          </div>
                        ) : order.status === "Job Card Issued" ? (
                          <div className="order-status issued1">
                            <Dribbble size={16} />
                            Job Card Issued
                          </div>
                        ) : (
                          <span style={{ color: "red" }}>
                            <AlertCircle size={16} />
                            Unknown Status
                          </span>
                        )}
                      </td>
                      <td>{order.DocStatus === "O" ? "Open" : "Close"}</td>
                      <td>{order.salesEmployeeName || "Loading ..."}</td>
                      <td>
                        <button
                          onClick={() =>
                            handleActionClick(order.id, orderGroup)
                          }
                          className="action-button"
                        >
                          View Products
                        </button>
                      </td>
                      <td>
                        {/* Replace button with icons for view details and update order */}
                        <div className="action-icons2">
                          <div
                            className="action-icon2"
                            title="Update Status"
                            style={{ cursor: "pointer" }}
                          >
                            <button
                              onClick={() =>
                                handleViewClick(order.id, order.Ordertatus)
                              }
                              className="action-button"
                            >
                              View
                            </button>
                            {/* <button onClick={() => handleConfirmClick(order.id, order.Ordertatus)} className="action-button">Confirm Order</button> */}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : // Render all order if no filters are applied
                filteredOrders2.length > 0 ? (
                  filteredOrders2.map((order) => (
                    <tr key={order.id}>
                      <td style={{ color: "indigo" }}>
                        {order.id}
                        {rejectedPayments[order.id] && (
                          <span
                            title={rejectedPayments[order.id]}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              marginLeft: "6px",
                              background: "#fef2f2",
                              color: "#dc2626",
                              fontSize: "11px",
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: "4px",
                              border: "1px solid #fecaca",
                            }}
                          >
                            <AlertTriangle size={12} />
                            Rejected
                          </span>
                        )}
                      </td>
                      <td style={{ color: "red" }}>
                        {order.order_date || "N/A"}
                      </td>
                      <td style={{ color: "purple" }}>{order.expect_date}</td>
                      <td style={{ color: "darkblue" }}>{order.name}</td>
                      <td>{order.address}</td>
                      <td>{order.bname}</td>
                      <td>{currencyFormatter.format(order.total_amount)}</td>
                      <td style={{ color: "Green" }}>
                        {currencyFormatter.format(order.paid_amount)}
                      </td>
                      <td>{currencyFormatter.format(order.pending_amount)}</td>

                      <td>
                        {order.order_status === "Delivered" ? (
                          <div className="order-status delivered">
                            <CheckCircle className="success-icon" />
                            Delivered
                          </div>
                        ) : order.order_status === "Approved For Dispatch" ? (
                          <div className="order-status approved">
                            <span style={{ color: "white" }}>
                              <CheckCircle size={16} />
                              Approved for Dispatch
                            </span>
                          </div>
                        ) : order.order_status === "Waiting" ? (
                          <span style={{ color: "red" }}>
                            <Clock size={16} />
                            Waiting
                          </span>
                        ) : order.order_status === "Dispatched" ? (
                          <div className="order-status dispatched">
                            <CheckCircleFill className="success-icon1" />
                            Dispatched
                          </div>
                        ) : order.order_status === "Job Card Issued" ? (
                          <div className="order-status issued1">
                            <Dribbble size={16} />
                            Job Card Issued
                          </div>
                        ) : (
                          <span style={{ color: "red" }}>
                            <AlertCircle size={16} />
                            Unknown Status
                          </span>
                        )}
                      </td>

                      <td>
                        {" "}
                        {order.order_status === "Delivered" ? (
                          <div className="order-status delivered">
                            <CheckCircle className="success-icon" />
                            Delivered
                          </div>
                        ) : order.order_status === "Approved For Dispatch" ? (
                          <div className="order-status approved">
                            <span style={{ color: "white" }}>
                              <CheckCircle size={16} />
                              Approved for Dispatch
                            </span>
                          </div>
                        ) : order.order_status === "Waiting" ? (
                          <span style={{ color: "red" }}>
                            <Clock size={16} />
                            Waiting
                          </span>
                        ) : order.order_status === "Dispatched" ? (
                          <div className="order-status dispatched">
                            <CheckCircleFill className="success-icon1" />
                            Dispatched
                          </div>
                        ) : order.order_status === "Job Card Issued" ? (
                          <div className="order-status issued1">
                            <Dribbble size={16} />
                            Job Card Issued
                          </div>
                        ) : (
                          <span style={{ color: "red" }}>
                            <AlertCircle size={16} />
                            Unknown Status
                          </span>
                        )}
                      </td>

                      <td>
                        {/* Replace button with icons for view details and update order */}
                        <div className="action-icons2">
                          <div
                            className="action-icon2"
                            style={{ cursor: "pointer" }}
                          >
                            <button
                              onClick={() => handleOrderDetailsClick(order.id)}
                              className="action-button"
                            >
                              View Details
                            </button>
                          </div>
                          {/* <div className="action-icon2"  style={{ cursor: "pointer" }}>
                                                        <button onClick={() => handleStatusUpdateClick(order.id, order.status)} className="action-button">Confirm Order</button>
                                                    </div> */}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="12"
                      style={{ textAlign: "center", padding: "20px" }}
                    >
                      <div>
                        <img
                          src={noData}
                          alt="No data available"
                          style={{ width: "300px", height: "250px", marginBottom: "10px" }}
                        />
                        <p style={{ color: "gray", fontSize: "16px" }}>
                          No data available
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            )}
          </table>
          </div>
          {filterOptions.month || filterOptions.year || filterOptions.status ? (
            <div>
              {/* Pagination */}
              <div className="pagination">
                {/* Prev button */}
                <button
                  onClick={() => setCurrentPage1(currentPage1 - 1)}
                  disabled={currentPage1 === 1}
                  className="pagination-button"
                >
                  Prev
                </button>
                {/* Page numbers */}
                <div className="page-numbers">
                  {[
                    ...Array(
                      Math.ceil(FilteredOrders1.length / entriesPerPage)
                    ).keys(),
                  ].map((number) => (
                    <button
                      key={number + 1}
                      onClick={() => setCurrentPage1(number + 1)}
                      className={
                        currentPage1 === number + 1
                          ? "active page-button"
                          : "page-button"
                      }
                    >
                      {number + 1}
                    </button>
                  ))}
                </div>
                {/* Next button */}
                <button
                  onClick={() => setCurrentPage1(currentPage1 + 1)}
                  disabled={
                    currentPage1 ===
                    Math.ceil(FilteredOrders1.length / entriesPerPage)
                  }
                  className="pagination-button"
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Pagination */}
              <div className="pagination">
                {/* Prev button */}
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="pagination-button"
                >
                  Prev
                </button>
                {/* Page numbers */}
                <div className="page-numbers">
                  {[
                    ...Array(
                      Math.ceil(FilteredOrders.length / entriesPerPage)
                    ).keys(),
                  ].map((number) => (
                    <button
                      key={number + 1}
                      onClick={() => setCurrentPage(number + 1)}
                      className={
                        currentPage === number + 1
                          ? "active page-button"
                          : "page-button"
                      }
                    >
                      {number + 1}
                    </button>
                  ))}
                </div>
                {/* Next button */}
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={
                    currentPage ===
                    Math.ceil(FilteredOrders.length / entriesPerPage)
                  }
                  className="pagination-button"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onRequestClose={handleCloseModal}
          selectedOrderItems={selectedOrderItems}
        />
      )}

      {isStatusUpdateModalOpen && ( // Render status update modal if open
        <StatusUpdateModal
          isOpen={isStatusUpdateModalOpen}
          onRequestClose={() => setIsStatusUpdateModalOpen(false)}
          orderId={selectedOrderId}
          id={selectedOrderItems[0]?.id} // Pass order number as prop
        />
      )}

      <ToastContainer />
    </>
  );
};

export default WaitingOrders;
