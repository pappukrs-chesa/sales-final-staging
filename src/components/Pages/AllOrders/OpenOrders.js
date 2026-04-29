import React, { useState, useEffect } from "react";
import { X } from "react-feather";
import Sidebar from "../../Sidebar/Sidebar";
import "../../Dashboard/Allorders.css";
import Modal from "../../Products/Modal";
import { CheckCircle, AlertCircle, Tool, Clock, Info } from "react-feather";
import { toast } from "react-hot-toast";
import StatusUpdateModal from "../../Products/StatusUpdateModal";
import PaymentUpdateModal from "../../Products/PaymentUpdateModal";
import { CheckCircleFill } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import NotificationButton from "../../../Notification/NotificationButton";
import { useAuth } from "../../../ContextAPI/AuthContext";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import { FaExclamationTriangle, FaEdit } from "react-icons/fa";
import axios from "axios";
import NotFound from "../../ErrorBoundaries/NotFound";
import { Table } from "semantic-ui-react";
import "semantic-ui-css/semantic.min.css";
import { BASE_URL } from '../../../config/apiConfig';

const OpenOrders = () => {
  const { isSidebarOpen } = useSidebar();
  const [searchTerm, setSearchTerm] = useState("");
  const { user, token } = useAuth();
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPage1, setCurrentPage1] = useState(1);
  const [entriesPerPage] = useState(5);
  const [orders, setOrders] = useState([]);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [orderByOrderDate] = useState("asc");
  const [orderByDispatchDate] = useState("asc");
  const [isStatusUpdateModalOpen, setIsStatusUpdateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentOrder, setSelectedPaymentOrder] = useState(null);
  const [editableOrderId, setEditableOrderId] = useState(null);
  const [expectedDispatchDates, setExpectedDispatchDates] = useState({});
  const [filteredOrders] = useState(orders);
  const navigate = useNavigate();
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrderStatus, setSelectedOrderStatus] = useState(null);
  const [isPicklistModalOpen, setIsPicklistModalOpen] = useState(false);
  const [employeeInputs, setEmployeeInputs] = useState({
    color: "",
    dispatchDate: ""
  });
  const [filterOptions] = useState({
    month: "",
    year: "",
    status: "",
  });
  const [hoveredDownPayment, setHoveredDownPayment] = useState(null);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
    } else {
      setAuthLoading(false);
    }
  }, [user, token, navigate]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);

        const salesPerson = sessionStorage.getItem("sales_person");
        const role = sessionStorage.getItem("role");

        const salesEmpResponse = await fetch(
          `${BASE_URL}/sales_employees_info`
        );

        if (!salesEmpResponse.ok) {
          throw new Error("Failed to fetch sales employees data");
        }

        const salesEmpData = await salesEmpResponse.json();
        let matchingSalesEmpIds = [];
        let employeeNamesMap = {};

        if (role === "coordinator") {
          const salesPersonLower = salesPerson ? salesPerson.toLowerCase() : "";

          const coordinatorId = {
            "sadul singh": 1,
            "sangeetha k": 2,
            samrin: 3,
            "kavya a": 4,
          }[salesPersonLower];

          const matchingEmployees = salesEmpData.filter(
            (emp) => Number(emp.coordinator) === coordinatorId
          );

          matchingSalesEmpIds = matchingEmployees.map((emp) => emp.id);
          matchingEmployees.forEach((emp) => {
            employeeNamesMap[emp.id] = emp.bname || emp.username;
          });
        } else if (role === "sale_staff") {
          const salesPersonLower = salesPerson ? salesPerson.toLowerCase() : "";

          const matchingEmployee = salesEmpData.find(
            (emp) => emp.username.toLowerCase() === salesPersonLower
          );

          if (matchingEmployee) {
            matchingSalesEmpIds = [matchingEmployee.id];
            employeeNamesMap[matchingEmployee.id] =
              matchingEmployee.bname || matchingEmployee.username;
          }
        }

        const ordersResponse = await fetch(
          `${BASE_URL}/get_all_orders`
        );

        if (!ordersResponse.ok) {
          throw new Error("Failed to fetch orders data");
        }

        const ordersData = await ordersResponse.json();
        console.log("Fetched orders data:", ordersData);

        let filteredOrders = [];

        if (role === "coordinator" && matchingSalesEmpIds.length > 0) {
          filteredOrders = ordersData
            .filter((order) =>
              matchingSalesEmpIds.includes(Number(order.SalesEmp))
            )
            .map((order) => ({
              ...order,
              employeeName:
                employeeNamesMap[Number(order.SalesEmp)] || "Unknown",
            }));
        } else if (role === "sale_staff" && matchingSalesEmpIds.length > 0) {
          filteredOrders = ordersData
            .filter(
              (order) => Number(order.SalesEmp) === matchingSalesEmpIds[0]
            )
            .map((order) => ({
              ...order,
              employeeName:
                employeeNamesMap[matchingSalesEmpIds[0]] || "Unknown",
            }));
        } else if (role === "sale_head") {
          filteredOrders = ordersData.map((order) => {
            const employeeName =
              salesEmpData.find(
                (emp) => Number(emp.id) === Number(order.SalesEmp)
              )?.bname || "Unknown";

            return {
              ...order,
              employeeName,
            };
          });
        }
        setOrders(filteredOrders);
        setIsLoading(false);
        setError(null);
      } catch (error) {
        setIsLoading(false);
        setError("Failed to fetch orders. Please try again later.");
      }
    };

    fetchOrders();
  }, []);

  if (authLoading) {
    return <div className="loader21"></div>;
  }

  if (error) {
    return <NotFound />;
  }

  const handleOrderDetailsClick = (orderId) => {
    const orderDetails = orders.find((order) => order.OrderID === orderId);
    const encryptedOrderId = btoa(orderId.toString());
    if (orderDetails) {
      const orderItems = orders.filter((order) => order.OrderID === orderId);
      const orderWithItem = { ...orderDetails, orderItems };
      navigate(`/release/${encryptedOrderId}`, { state: { orderWithItem } });
      // console.log(orderWithItem);
    } else {
      console.error("Order details not found");
    }
  };

  const handleActionClick = (orderId, orderItems) => {
    setSelectedOrderId(orderId);
    setSelectedOrderItems(orderItems);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedOrderId(null);
    setSelectedOrderItems([]);
    setIsModalOpen(false);
  };

  const handlePaymentUpdate = (orderId, orderNumber) => {
    setSelectedPaymentOrder({ orderId, orderNumber });
    setIsPaymentModalOpen(true);
  };

  const groupedOrders = orders.reduce((acc, order) => {
    if (!acc[order.OrderID]) {
      acc[order.OrderID] = [];
    }
    acc[order.OrderID].push(order);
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

  const FilteredOrders = groupedOrdersArray.filter((orderGroup) => {
    const matchesSearch = orderGroup.some(
      (order) =>
        order.OrderNumber?.toString().includes(searchTerm.toString()) ||
        order.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.CustomerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    let matchesStatus = true;
    if (statusFilter) {
      if (statusFilter === "Unknown") {
        const knownStatuses = ["Delivered", "Approved For Dispatch", "Ready For Dispatch", "Dispatched", "Job Card Issued"];
        matchesStatus = !knownStatuses.includes(orderGroup[0].OrderStatus);
      } else {
        matchesStatus = orderGroup[0].OrderStatus === statusFilter;
      }
    }
    
    return matchesSearch && matchesStatus;
  });

  const sortOrders = (FilteredOrders, sortBy, sortOrder) => {
    return FilteredOrders.sort((a, b) => {
      let valueA = a[sortBy] ?? (sortOrder === "asc" ? Infinity : -Infinity);
      let valueB = b[sortBy] ?? (sortOrder === "asc" ? Infinity : -Infinity);

      if (typeof valueA === "string" && typeof valueB === "string") {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      } else if (!isNaN(valueA) && !isNaN(valueB)) {
        valueA = Number(valueA);
        valueB = Number(valueB);
      }

      if (sortOrder === "asc") {
        return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
      } else {
        return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
      }
    });
  };

  const handleSort = (clickedColumn) => {
    if (sortColumn !== clickedColumn) {
      setSortColumn(clickedColumn);
      setSortDirection('ascending');
      const sorted = [...orders].sort((a, b) => {
        const aVal = a[clickedColumn] || '';
        const bVal = b[clickedColumn] || '';
        return aVal > bVal ? 1 : -1;
      });
      setOrders(sorted);
    } else {
      setSortDirection(sortDirection === 'ascending' ? 'descending' : 'ascending');
      setOrders([...orders].reverse());
    }
  };

  const FilteredOrders1 = groupedOrdersArray1.filter((orderGroup) => {
    const matchesSearch = orderGroup.some(
      (order) =>
        order.OrderNumber?.toString().includes(searchTerm.toString()) ||
        order.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.CustomerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    let matchesStatus = true;
    if (statusFilter) {
      if (statusFilter === "Unknown") {
        const knownStatuses = ["Delivered", "Approved For Dispatch", "Ready For Dispatch", "Dispatched", "Job Card Issued"];
        matchesStatus = !knownStatuses.includes(orderGroup[0].OrderStatus);
      } else {
        matchesStatus = orderGroup[0].OrderStatus === statusFilter;
      }
    }
    
    return matchesSearch && matchesStatus;
  });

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
  const convertToISODate = (dateStr) => {
    const [day, month, year] = dateStr.split("-");
    return `${year}-${month}-${day}`;
  };

  const isDateValid = (dateStr) => {
    const date = new Date(convertToISODate(dateStr));
    return !isNaN(date.getTime());
  };

  const today = new Date(); // Current date

  const handleCheckboxChange = (orderId) => {
    const order = orders.find(o => o.OrderID === orderId);
    
    if (selectedIds.includes(orderId)) {
      setSelectedIds((prevSelected) =>
        prevSelected.filter((id) => id !== orderId)
      );
      setSelectedOrderStatus(null);
    } else {
      setSelectedIds((prevSelected) => [...prevSelected, orderId]);
      setSelectedOrderStatus(order?.OrderStatus);
    }

    if (editableOrderId === orderId) {
      setEditableOrderId(null);
    } else {
      setEditableOrderId(orderId);
    }
  };

  const handleExpectedDispatchDateChange = (orderId, newDate) => {
    setExpectedDispatchDates((prevDates) => ({
      ...prevDates,
      [orderId]: newDate,
    }));
  };

  const handleForecastClick = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one order.");
      return;
    }

    const loadingToastId = toast.loading("Please wait while we process...");

    try {
      const patchPromises = selectedIds.map(async (orderId) => {
        const docDueDate = expectedDispatchDates[orderId];
        const existingForecastInfo = orders.find(
          (orderGroup) => orderGroup.OrderID === orderId
        )?.ForecastInfo;
        const currentDate = new Date().toISOString();
        const forecastInfo = existingForecastInfo
          ? `old ${currentDate}`
          : `new ${currentDate}`;
        console.log("Forecast info:", forecastInfo);
        if (!docDueDate) {
          throw new Error(
            `Please select a closing date for Order ID: ${orderId}`
          );
        }
        // return
        await axios.patch(
          `${BASE_URL}/patch_order_dueDate`,
          {
            salesOrderId: orderId,
            DocDueDate: docDueDate,
            forecastInfo: forecastInfo,
          }
        );
        const orderDetails = currentEntries.find(
          (orderGroup) => orderGroup[0].OrderID === orderId
        )[0];

        return axios.post(`${BASE_URL}/forecasted_orders`, {
          orderid: orderId,
          ordernumber: orderDetails.OrderNumber,
          name: orderDetails.CustomerName,
          expect_date: docDueDate,
          order_date: orderDetails.OrderDate.split("-").reverse().join("-"),
          SalesEmployee: orderDetails.employeeName,
          value: orderDetails.Total,
        });
      });
      await Promise.all(patchPromises);
      toast.dismiss(loadingToastId);
      toast.success("Forecast dates updated and stored successfully!");
      window.location.reload();
    } catch (error) {
      toast.dismiss(loadingToastId);
      toast.error(error.message || "Failed to update dispatch dates.");
    }
  };

  const handleViewDetails = (order) => {
    navigate(`/order/${order}`, { state: { order } });
  };

  const handleMoveToPicklist = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one order.");
      return;
    }

    setIsPicklistModalOpen(true);
  };

  const handlePicklistSubmit = async () => {
    if (!employeeInputs.color.trim()) {
      toast.error("Please enter a color.");
      return;
    }
    if (!employeeInputs.dispatchDate) {
      toast.error("Please select a dispatch date.");
      return;
    }

    const loadingToastId = toast.loading("Processing picklist request...");
    setIsPicklistModalOpen(false);

    try {
      for (const orderId of selectedIds) {
        const orderRows = orders.filter(
          (o) => o.OrderID.toString() === orderId.toString()
        );

        if (orderRows.length === 0) continue;

        const order = orderRows[0];

        const hasDCH = orderRows.some((row) =>
          row.ItemCode?.startsWith("DCH")
        );

        if (!hasDCH) {
          console.log(
            `Order ${order.OrderNumber} skipped: No product ItemCode starts with DCH.`
          );
          continue;
        }

        const dchDescriptions = orderRows
          .filter((r) => r.ItemCode?.startsWith("DCH"))
          .map((r) => r.ItemDescription)
          .join(", ");

        const cellularResponse = await axios.get(
          `${BASE_URL}/get-cellular?CardName=${encodeURIComponent(order.CustomerName)}`
        );
        const cellular = cellularResponse.data.Cellular || "";
        console.log(cellular);
        console.log("matrial",{
            order_id: order.OrderID,
            order_number: order.OrderNumber,
            itemName: dchDescriptions,
            oldAddress: order.Address,
            phoneNumber: cellular,
            old_color: order.Color,
            customerName: order.CustomerName,
            old_dispatch_date: order.ExpectedDispatchDate || "",
            employee_entered_color: employeeInputs.color,
            employee_entered_dispatch_date: employeeInputs.dispatchDate,
          });
          // return

        try {
          await axios.patch(`${BASE_URL}/move_to_picklist_sql`, {
            order_id: order.OrderID,
            order_number: order.OrderNumber,
            itemName: dchDescriptions,
            oldAddress: order.Address,
            phoneNumber: cellular,
            old_color: order.Color,
            customerName: order.CustomerName,
            old_dispatch_date: order.ExpectedDispatchDate || "",
            employee_entered_color: employeeInputs.color,
            employee_entered_dispatch_date: employeeInputs.dispatchDate,
          });
        } catch (err) {
          if (err.response?.data?.details?.includes("Duplicate entry")) {
            toast.dismiss(loadingToastId);
            toast.error("Message Already sent to customer once please followup");
            return;
          }
          throw err;
        }
      }

      toast.dismiss(loadingToastId);
      toast.success("Picklist request sent successfully!");
      setSelectedIds([]);
      setSelectedOrderStatus(null);
      setEmployeeInputs({ color: "", dispatchDate: "" });
      window.location.reload();
    } catch (error) {
      toast.dismiss(loadingToastId);
      if (!error.response?.data?.details?.includes("Duplicate entry")) {
        toast.error("Failed to send picklist request.");
      }
      console.error("Error moving to picklist:", error);
    }
  };

  const renderPagination = (
    currentPage,
    setCurrentPage,
    filteredOrders,
    entriesPerPage
  ) => {
    const totalPages = Math.ceil(filteredOrders.length / entriesPerPage);
    const displayPages = 3;

    const generatePaginationButtons = () => {
      let buttons = [];
      if (totalPages <= 1) return buttons;

      if (currentPage > 1) {
        buttons.push(
          <button key="prev" onClick={() => setCurrentPage(currentPage - 1)}>
            Prev
          </button>
        );
      }

      buttons.push(
        <button
          key={1}
          onClick={() => setCurrentPage(1)}
          className={currentPage === 1 ? "active" : ""}
        >
          1
        </button>
      );

      if (currentPage > displayPages + 2) {
        buttons.push(<span key="ellipsis-start">...</span>);
      }

      for (
        let i = Math.max(2, currentPage - displayPages);
        i <= Math.min(totalPages - 1, currentPage + displayPages);
        i++
      ) {
        buttons.push(
          <button
            key={i}
            onClick={() => setCurrentPage(i)}
            className={i === currentPage ? "active" : ""}
          >
            {i}
          </button>
        );
      }
      if (currentPage < totalPages - displayPages - 1) {
        buttons.push(<span key="ellipsis-end">...</span>);
      }

      if (totalPages > 1) {
        buttons.push(
          <button
            key={totalPages}
            onClick={() => setCurrentPage(totalPages)}
            className={currentPage === totalPages ? "active" : ""}
          >
            {totalPages}
          </button>
        );
      }

      if (currentPage < totalPages) {
        buttons.push(
          <button key="next" onClick={() => setCurrentPage(currentPage + 1)}>
            Next
          </button>
        );
      }

      return buttons;
    };

    return <div className="pagination">{generatePaginationButtons()}</div>;
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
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
        <Sidebar />
        <div className="main-content" style={{ left: "87%" }}>
          <div className="header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h1>Open Orders</h1>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "20px",
                border: "1px solid #ccc",
                fontSize: "14px",
                cursor: "pointer",
                backgroundColor: "white",
                width: "200px",
              }}
            >
              <option value="">All Status</option>
              <option value="Delivered">Delivered</option>
              <option value="Approved For Dispatch">Approved For Dispatch</option>
              <option value="Ready For Dispatch">Ready For Dispatch</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Job Card Issued">Job Card Issued</option>
              <option value="Unknown">Unknown</option>
            </select>
          </div>
          <div className="entry-and-button">
            <div
              className="search-bar-container"
              style={{
                marginTop: "0px",
                margin: "0px",
              }}
            >
              <input
                type="text"
                placeholder=" Search by OrderNumber..."
                className="search-bar"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              {searchTerm && (
                <X className="clear-icon" onClick={() => setSearchTerm("")} />
              )}
            </div>
            {filterOptions.month ||
            filterOptions.year ||
            filterOptions.status ? (
              <div
                className="entries-info"
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: "16px",
                  margin: "-30px",
                  fontWeight: "bold",
                  position: "relative",
                  marginTop: "10px",
                  marginLeft: isSidebarOpen ? "50px" : "160px",
                }}
              >
                Showing {currentEntries1.length} of {FilteredOrders1.length}{" "}
                entries
              </div>
            ) : (
              <div
                className="entries-info"
                style={{
                  fontFamily: "Arial, sans-serif",
                  fontSize: "16px",
                  margin: "-30px",
                  fontWeight: "bold",
                  position: "relative",
                  top: "10px",
                  marginLeft: isSidebarOpen ? "100px" : "160px",
                }}
              >
                Showing {currentEntries.length} of {FilteredOrders.length}{" "}
                entries
              </div>
            )}

            {editableOrderId && (
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <button
                  className="update-date-button"
                  onClick={() => handleForecastClick(editableOrderId)}
                >
                  <FaEdit className="icon" /> Forecast Update
                </button>
                {(() => {
                  const knownStatuses = ["Delivered", "Approved For Dispatch", "Ready For Dispatch", "Dispatched", "Job Card Issued"];
                  const isUnknownStatus = !knownStatuses.includes(selectedOrderStatus);
                  return isUnknownStatus && (
                    <button
                      className="update-date-button"
                      style={{ backgroundColor: "#2e7d32" }}
                      onClick={handleMoveToPicklist}
                    >
                      Move to Picklist
                    </button>
                  );
                })()}
              </div>
            )}
          </div>
          <div style={{ width: "100%", overflowX: "auto" }}>
            <Table celled sortable compact size="small" style={{ width: "100%", fontSize: "10px" }}>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell style={{ width: "2%", padding: "6px" }}></Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'OrderID' ? sortDirection : null} onClick={() => handleSort('OrderID')} style={{ width: "5%", padding: "6px" }}>
                    Order ID
                  </Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'OrderNumber' ? sortDirection : null} onClick={() => handleSort('OrderNumber')} style={{ width: "6%", padding: "6px" }}>Order No</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'employeeName' ? sortDirection : null} onClick={() => handleSort('employeeName')} style={{ width: "7%", padding: "6px" }}>Sales Emp</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'OrderDate' ? sortDirection : null} onClick={() => handleSort('OrderDate')} style={{ width: "6%", padding: "6px" }}>
                    Order Date
                  </Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'ExpectedDispatchDate' ? sortDirection : null} onClick={() => handleSort('ExpectedDispatchDate')} style={{ width: "6%", padding: "6px" }}>
                    Dispatch
                  </Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'CustomerName' ? sortDirection : null} onClick={() => handleSort('CustomerName')} style={{ width: "9%", padding: "6px" }}>Customer</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'Address' ? sortDirection : null} onClick={() => handleSort('Address')} style={{ width: "9%", padding: "6px" }}>Address</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'Color' ? sortDirection : null} onClick={() => handleSort('Color')} style={{ width: "5%", padding: "6px" }}>Color</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'OrderStatus' ? sortDirection : null} onClick={() => handleSort('OrderStatus')} style={{ width: "7%", padding: "6px" }}>Status</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'DocStatus' ? sortDirection : null} onClick={() => handleSort('DocStatus')} style={{ width: "5%", padding: "6px" }}>Doc</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'Total' ? sortDirection : null} onClick={() => handleSort('Total')} style={{ width: "6%", padding: "6px" }}>Total</Table.HeaderCell>
                  <Table.HeaderCell sorted={sortColumn === 'TotalDownPayment' ? sortDirection : null} onClick={() => handleSort('TotalDownPayment')} style={{ width: "6%", padding: "6px" }}>Down Pay</Table.HeaderCell>
                  <Table.HeaderCell style={{ width: "6%", padding: "6px" }}>Pending</Table.HeaderCell>
                  <Table.HeaderCell style={{ width: "6%", padding: "6px" }}>Products</Table.HeaderCell>
                  <Table.HeaderCell style={{ width: "7%", padding: "6px" }}>Action</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              {isLoading ? (
                <Table.Body>
                  <Table.Row>
                    <Table.Cell colSpan={16} style={{ textAlign: "center", padding: "30px" }}>
                      <div className="loader21"></div>
                    </Table.Cell>
                  </Table.Row>
                </Table.Body>
              ) : (
                <Table.Body>
                  {filterOptions.month ||
                  filterOptions.year ||
                  filterOptions.status
                    ? currentEntries1.map((orderGroup) => (
                        <Table.Row 
                          key={orderGroup[0].OrderNumber}
                          onClick={() => handleCheckboxChange(orderGroup[0].OrderID)}
                          style={{ cursor: "pointer" }}
                        >
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(orderGroup[0].OrderID)}
                              onChange={() => handleCheckboxChange(orderGroup[0].OrderID)}
                            />
                          </Table.Cell>
                          <Table.Cell style={{ color: "#5e35b1", fontWeight: "600" }}>{orderGroup[0].OrderID}</Table.Cell>
                          <Table.Cell style={{ color: "#2e7d32", fontWeight: "600" }}>{orderGroup[0].OrderNumber}</Table.Cell>
                          <Table.Cell>{orderGroup[0].employeeName}</Table.Cell>
                          <Table.Cell style={{ color: "#c62828" }}>{orderGroup[0].OrderDate}</Table.Cell>
                          <Table.Cell style={{ color: "#6a1b9a" }}>{orderGroup[0].ExpectedDispatchDate}</Table.Cell>
                          <Table.Cell style={{ color: "#1565c0" }}>{orderGroup[0].CustomerName}</Table.Cell>
                          <Table.Cell>{orderGroup[0].Address}</Table.Cell>
                          <Table.Cell>{orderGroup[0].Color}</Table.Cell>
                          <Table.Cell>
                            {orderGroup[0].OrderStatus === "Delivered" ? (
                              <div className="order-status delivered">
                                <CheckCircle className="success-icon" />
                                Delivered
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Approved For Dispatch" ? (
                              <div className="order-status approved">
                                <span style={{ color: "white" }}>
                                  <CheckCircle size={16} />
                                  Approved for Dispatch
                                </span>
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Ready For Dispatch" ? (
                              <span style={{ color: "purple" }}>
                                <Clock size={16} />
                                Ready for Dispatch
                              </span>
                            ) : orderGroup[0].OrderStatus === "Dispatched" ? (
                              <div className="order-status dispatched">
                                <CheckCircleFill className="success-icon1" />
                                Dispatched
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Job Card Issued" ? (
                              <div className="order-status issued1">
                                <Tool size={16} />
                                Job Card Issued
                              </div>
                            ) : (
                              <span style={{ color: "red" }}>
                                <AlertCircle size={16} />
                                Unknown Status
                              </span>
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {orderGroup[0].DocStatus === "O" ? "Open" : "Close"}
                          </Table.Cell>
                          <Table.Cell style={{ color: "green", fontWeight: "bold" }}>{orderGroup[0].Total?.toLocaleString()}</Table.Cell>
                          <Table.Cell 
                            style={{ color: "blue", fontWeight: "bold", position: "relative", cursor: "pointer" }}
                            onMouseEnter={() => setHoveredDownPayment(orderGroup[0].OrderID)}
                            onMouseLeave={() => setHoveredDownPayment(null)}
                          >
                            {(orderGroup[0].TotalDownPayment || 0).toLocaleString()}
                            {orderGroup[0].DownPayments && orderGroup[0].DownPayments.length > 0 && (
                              <Info size={12} style={{ marginLeft: "4px", verticalAlign: "middle" }} />
                            )}
                            {hoveredDownPayment === orderGroup[0].OrderID && orderGroup[0].DownPayments && (
                              <div style={{
                                position: "absolute",
                                top: "-40px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                background: "#333",
                                color: "white",
                                padding: "8px 12px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                whiteSpace: "nowrap",
                                zIndex: 1000,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                              }}>
                                Payments: {orderGroup[0].DownPayments.map((payment) => formatCurrency(payment)).join(" + ")}
                                <div style={{
                                  position: "absolute",
                                  top: "100%",
                                  left: "50%",
                                  transform: "translateX(-50%)",
                                  width: 0,
                                  height: 0,
                                  borderLeft: "6px solid transparent",
                                  borderRight: "6px solid transparent",
                                  borderTop: "6px solid #333"
                                }}></div>
                              </div>
                            )}
                          </Table.Cell>
                          <Table.Cell style={{ color: "red", fontWeight: "bold" }}>{((orderGroup[0].Total || 0) - (orderGroup[0].TotalDownPayment || 0)).toLocaleString()}</Table.Cell>
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() =>
                                handleActionClick(
                                  orderGroup[0].OrderID,
                                  orderGroup
                                )
                              }
                              className="continue-button1"
                            >
                              View Products
                            </button>
                          </Table.Cell>
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <div className="action-icons2">
                              <button
                                onClick={() =>
                                  handleOrderDetailsClick(
                                    orderGroup[0].OrderID,
                                    orderGroup[0].OrderNumber
                                  )
                                }
                                className="button-21"
                                style={{ marginBottom: '5px' }}
                              >
                                DC creation
                              </button>
                              <button
                                onClick={() => handlePaymentUpdate(orderGroup[0].OrderID, orderGroup[0].OrderNumber)}
                                className="continue-button1"
                              >
                                Update Payment
                              </button>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))
                    : currentEntries.map((orderGroup) => (
                        <Table.Row 
                          key={orderGroup[0].OrderNumber}
                          onClick={() => handleCheckboxChange(orderGroup[0].OrderID)}
                          style={{ cursor: "pointer" }}
                        >
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(orderGroup[0].OrderID)}
                              onChange={() => handleCheckboxChange(orderGroup[0].OrderID)}
                            />
                          </Table.Cell>
                          <Table.Cell style={{ color: "#5e35b1", fontWeight: "600" }}>
                            {orderGroup[0].OrderID}
                            {isDateValid(orderGroup[0].ExpectedDispatchDate) &&
                            new Date(
                              convertToISODate(
                                orderGroup[0].ExpectedDispatchDate
                              )
                            ) < today ? (
                              <FaExclamationTriangle
                                style={{ color: "red", marginLeft: "8px" }}
                                className="error-icon"
                              />
                            ) : null}
                          </Table.Cell>
                          <Table.Cell style={{ color: "#2e7d32", fontWeight: "600" }}>{orderGroup[0].OrderNumber}</Table.Cell>
                          <Table.Cell>{orderGroup[0].employeeName}</Table.Cell>
                          <Table.Cell style={{ color: "#c62828" }}>{orderGroup[0].OrderDate}</Table.Cell>
                          <Table.Cell style={{ color: "#6a1b9a" }}>
                            {orderGroup[0].ExpectedDispatchDate || "-"}
                          </Table.Cell>
                          <Table.Cell style={{ color: "#1565c0" }}>{orderGroup[0].CustomerName}</Table.Cell>
                          <Table.Cell>{orderGroup[0].Address}</Table.Cell>
                          <Table.Cell>{orderGroup[0].Color}</Table.Cell>
                          <Table.Cell>
                            {orderGroup[0].OrderStatus === "Delivered" ? (
                              <div className="order-status delivered">
                                <CheckCircle className="success-icon" />
                                Delivered
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Approved For Dispatch" ? (
                              <div className="order-status approved">
                                <span style={{ color: "white" }}>
                                  <CheckCircle size={16} />
                                  Approved for Dispatch
                                </span>
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Ready For Dispatch" ? (
                              <span style={{ color: "purple" }}>
                                <Clock size={16} />
                                Ready for Dispatch
                              </span>
                            ) : orderGroup[0].OrderStatus === "Dispatched" ? (
                              <div className="order-status dispatched">
                                <CheckCircleFill className="success-icon1" />
                                Dispatched
                              </div>
                            ) : orderGroup[0].OrderStatus ===
                              "Job Card Issued" ? (
                              <div className="order-status issued1">
                                <Tool size={30} className="icon12" />
                                Job Card Issued
                              </div>
                            ) : (
                              <span style={{ color: "red" }}>
                                <AlertCircle size={16} />
                                Unknown Status
                              </span>
                            )}
                          </Table.Cell>
                          <Table.Cell>
                            {orderGroup[0].DocStatus === "O" ? "Open" : "Close"}
                          </Table.Cell>
                          <Table.Cell style={{ color: "green", fontWeight: "bold" }}>{orderGroup[0].Total.toLocaleString()}</Table.Cell>
                          <Table.Cell 
                            style={{ color: "blue", fontWeight: "bold", position: "relative", cursor: "pointer" }}
                            onMouseEnter={() => setHoveredDownPayment(orderGroup[0].OrderID)}
                            onMouseLeave={() => setHoveredDownPayment(null)}
                          >
                            {(orderGroup[0].TotalDownPayment || 0).toLocaleString()}
                            {orderGroup[0].DownPayments && orderGroup[0].DownPayments.length > 0 && (
                              <Info size={12} style={{ marginLeft: "4px", verticalAlign: "middle" }} />
                            )}
                            {hoveredDownPayment === orderGroup[0].OrderID && orderGroup[0].DownPayments && (
                              <div style={{
                                position: "absolute",
                                top: "-40px",
                                left: "50%",
                                transform: "translateX(-50%)",
                                background: "#333",
                                color: "white",
                                padding: "8px 12px",
                                borderRadius: "4px",
                                fontSize: "12px",
                                whiteSpace: "nowrap",
                                zIndex: 1000,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                              }}>
                                Payments: {orderGroup[0].DownPayments.map((payment) => formatCurrency(payment)).join(" + ")}
                                <div style={{
                                  position: "absolute",
                                  top: "100%",
                                  left: "50%",
                                  transform: "translateX(-50%)",
                                  width: 0,
                                  height: 0,
                                  borderLeft: "6px solid transparent",
                                  borderRight: "6px solid transparent",
                                  borderTop: "6px solid #333"
                                }}></div>
                              </div>
                            )}
                          </Table.Cell>
                          <Table.Cell style={{ color: "red", fontWeight: "bold" }}>{((orderGroup[0].Total || 0) - (orderGroup[0].TotalDownPayment || 0)).toLocaleString()}</Table.Cell>
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() =>
                                handleActionClick(
                                  orderGroup[0].OrderID,
                                  orderGroup
                                )
                              }
                              className="continue-button1"
                            >
                              View Products
                            </button>
                          </Table.Cell>
                          <Table.Cell onClick={(e) => e.stopPropagation()}>
                            <div className="action-icons2">
                              <button
                                onClick={() =>
                                  handleViewDetails(orderGroup[0].OrderNumber)
                                }
                                className="continue-button1"
                                style={{ marginBottom: '5px' }}
                              >
                                View Details
                              </button>
                              <button
                                onClick={() => handlePaymentUpdate(orderGroup[0].OrderID, orderGroup[0].OrderNumber)}
                                className="continue-button1"
                              >
                                Update Payment
                              </button>
                            </div>
                          </Table.Cell>
                        </Table.Row>
                      ))}
                </Table.Body>
              )}
            </Table>
          </div>
          {filterOptions.month || filterOptions.year || filterOptions.status ? (
            <div>
              <div className="pagination">
                {renderPagination(
                  currentPage1,
                  setCurrentPage1,
                  FilteredOrders1,
                  entriesPerPage
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="pagination">
                {renderPagination(
                  currentPage,
                  setCurrentPage,
                  FilteredOrders,
                  entriesPerPage
                )}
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

      {isStatusUpdateModalOpen && (
        <StatusUpdateModal
          isOpen={isStatusUpdateModalOpen}
          onRequestClose={() => setIsStatusUpdateModalOpen(false)}
          orderId={selectedOrderId}
          orderNumber={selectedOrderItems[0]?.OrderNumber}
        />
      )}

      {isPaymentModalOpen && (
        <PaymentUpdateModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          orderId={selectedPaymentOrder?.orderId}
          orderNumber={selectedPaymentOrder?.orderNumber}
        />
      )}

      {isPicklistModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPicklistModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '400px',
            padding: '30px',
            borderRadius: '12px',
            backgroundColor: 'white'
          }}>
            <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: '600' }}>Enter Order Details</h2>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px' }}>Color *</label>
              <input
                type="text"
                value={employeeInputs.color}
                onChange={(e) => setEmployeeInputs({...employeeInputs, color: e.target.value})}
                placeholder="Enter color (e.g., Blue, Red, etc.)"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px' }}>Dispatch Date *</label>
              <input
                type="date"
                value={employeeInputs.dispatchDate}
                onChange={(e) => setEmployeeInputs({...employeeInputs, dispatchDate: e.target.value})}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setIsPicklistModalOpen(false);
                  setEmployeeInputs({ color: "", dispatchDate: "" });
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: '1px solid #ccc',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handlePicklistSubmit}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#2e7d32',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OpenOrders;
