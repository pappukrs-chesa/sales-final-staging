import React, { useEffect, useState } from "react";
import { X } from "react-feather";
import { Table } from "semantic-ui-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import "../Dashboard/Allorders.css";
import { useSidebar } from "../../ContextAPI/SidebarContext";
import styled, { ThemeProvider } from "styled-components";
import {
    CaretDownOutlined,
    CaretRightOutlined,
    ToolOutlined,
} from "@ant-design/icons";
import NotificationButton from "../../Notification/NotificationButton";
import "semantic-ui-css/semantic.min.css";

import Pagination from "../Pagination/Pagination";
import axios from "axios";
import toast from "react-hot-toast"
import PriorityModal from "../Modal/PriorityModal";
import "./Service.css";
import { Button, Modal, DatePicker } from "antd";
import AllocateEngineerModal from "../Modal/AllocateEngineerModal";
import { BASE_URL } from '../../config/apiConfig';

const BaseUrl = "https://chesadentalcare.com/assets/service/";

const FilterTypeBadge = styled.span`
  display: inline-block;
  padding: 2px 6px;
  margin: 1px;
  border-radius: 8px;
  font-size: 9px;
  font-weight: 500;
  color: white;
  white-space: nowrap;
  background-color: ${({ filterType }) => {
        switch (filterType) {
            case "Due Calls":
                return "#ff4d4f";
            case "LR Number":
                return "#52c41a";
            case "Consumption Pending":
                return "#faad14";
            case "Not Visited":
                return "#722ed1";
            case "Scheduled":
                return "#1890ff";
            case "Not satisfied":
                return "#eb2f96";
            case "No Closing Response":
                return "#fa8c16";
            case "Assign Technicians":
                return "#13c2c2";
            case "Spares Required":
                return "#f759ab";
            case "High Priority":
                return "#cf1322";
            case "Medium Priority":
                return "#d48806";
            case "Low Priority":
                return "#389e0d";
            case "Fresh Calls":
                return "#096dd9";
            default:
                return "#8c8c8c";
        }
    }};
`;

const ActionButton = styled(Button)`
  background-color: ${({ theme }) => theme.buttonBgColor};
  color: white;
  position: relative;
  border-radius: 20px;
  border: none;
  transition: background-color 0.3s;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverBgColor};
  }
`;


const CompactTable = styled(Table)`
  && td {
    padding: 4px 6px !important;
    vertical-align: top !important;
    word-wrap: break-word !important;
    overflow-wrap: break-word !important;
  }
  && th {
    padding: 6px 8px !important;
    font-size: 10px !important;
    font-weight: 600 !important;
  }
`;


const ActivityContainer = styled.div`
  padding: 20px;
  background-color: ${({ theme }) => theme.backgroundColor};
  color: ${({ theme }) => theme.textColor};
  border-radius: 12px;
  box-shadow: 0px 5px 15px rgba(0, 0, 0, 0.1);
  min-height: 100vh;
`;



const Service = () => {
    const { isSidebarOpen } = useSidebar();
    const [serviceCalls, setServiceCalls] = useState([]);
    const [allCloseCallsData, setAllCloseCallsData] = useState([]);
    const [noResponseData, setNoResponseData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dealerMap, setDealerMap] = useState({});
    const [isPriorityModalOpen, setPriorityModalOpen] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
    const [allTechnicianData, setAllTechnicianData] = useState([]);
    const [sortColumn, setSortColumn] = useState(null);
    const [sortDirection, setSortDirection] = useState(null);
    const [processedWaitingCalls, setProcessedWaitingCalls] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [allocateRecord, setAllocateRecord] = useState(null);
    const [expandedRows, setExpandedRows] = useState([]);
    const [allocateModalOpen, setAllocateModalOpen] = useState(false);
    const [technicianModalOpen, setTechnicianModalOpen] = useState(false);
    const [technicians, setTechnicians] = useState([]);
    const [selectedRow, setSelectedRow] = useState(null);
    const [selectedCall, setSelectedCall] = useState(null);
    const [selectedServiceCallID, setSelectedServiceCallID] = useState(null);
    const [customerUpdateLoading, setCustomerUpdateLoading] = useState(false);
    const [customerUpdate, setCustomerUpdate] = useState(null);
    const [allActivities, setAllActivities] = useState([]);
    const [rows, setRows] = useState([]);
    const [filteredCalls, setFilteredCalls] = useState([]);
    const [currentRecords, setCurrentRecords] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10;

    const employeeCode = sessionStorage.getItem("employeeCode"); // "6"
    const salesPerson = sessionStorage.getItem("sales_person");
    const crmId = sessionStorage.getItem("crm_id");
    const employeeId = sessionStorage.getItem("employeeID");


    const BaseUrl = "https://chesadentalcare.com/assets/service/";



    useEffect(() => {
        const stored = sessionStorage.getItem("technicians");

        if (stored) {
            try {
                setTechnicians(JSON.parse(stored));
            } catch {
                fetchTechnicians();
            }
        } else {
            fetchTechnicians();
        }
    }, []);

    const fetchTechnicians = async () => {
        try {
            const response = await fetch(`${BASE_URL}/get_technicians`);
            const result = await response.json();

            if (result?.value) {
                // filter technicians by source
                const filtered = result.value.filter(t => t.source === "cdcsl");

                // save to state
                setTechnicians(filtered);

                // save to session for fast reloads
                sessionStorage.setItem("technicians", JSON.stringify(filtered));
            }
        } catch (err) {
            console.error("Error fetching technicians", err);
        }
    };

    const WaitingopenModal = (r) => {
        const media = r?.appDetails;

        if (!media) {
            setSelectedCall(null);
            setIsModalOpen(true);
            return;
        }

        setSelectedCall(media);
        setIsModalOpen(true);
    };


    // 🔍 Filter logic (Dealer + Service ID + Subject + Name)
    useEffect(() => {
        const term = searchTerm.trim().toLowerCase();

        if (!term) {
            setFilteredCalls(rows);
            setCurrentPage(1);
            return;
        }

        const filtered = rows.filter(call =>
            String(call.ServiceID || "").toLowerCase().includes(term) ||
            String(call.Subject || "").toLowerCase().includes(term) ||
            String(call.Name || "").toLowerCase().includes(term) ||
            String(call.Dealer || "").toLowerCase().includes(term) ||
            String(call.CardCode || "").toLowerCase().includes(term)
        );

        setFilteredCalls(filtered);
        setCurrentPage(1);
    }, [searchTerm, rows]);

    const closeModal = () => {
        setIsModalVisible(false);
        setModalData(null);
        setModalLoading(false);
    };



    const getPriorityText = (priority) => {
        switch (priority) {
            case "scp_High":
                return "High";
            case "scp_Medium":
                return "Medium";
            default:
                return "Low";
        }
    };

    const handleUpdatePriority = (serviceCallId, newPriority) => {
        setData((prev) =>
            prev.map((item) =>
                item.ServiceCallID === serviceCallId
                    ? { ...item, Priority: newPriority }
                    : item
            )
        );
    };


    const getPriorityStylesPoppy = (priority) => {
        switch (priority) {
            case "scp_High":
                return {
                    background: "#ff4757",
                    color: "#ffffff",
                    borderColor: "#ff3742",
                };
            case "scp_Medium":
                return {
                    background: "#ffa502",
                    color: "#ffffff",
                    borderColor: "#ff9500",
                };
            default: // scp_Low
                return {
                    background: "#2ed573",
                    color: "#ffffff",
                    borderColor: "#26d467",
                };
        }
    };

    const handleOpenPriorityModal = (r) => {
        setSelectedRow(r);
        setPriorityModalOpen(true);
    };

    const getActivitiesForServiceCall = (serviceCallID) => {
        console.log("Filtering activities for:", serviceCallID);
        console.log("All activities:", allActivities);

        if (!serviceCallID) return [];

        return allActivities.filter(
            (activity) => activity.ServiceID === serviceCallID   // ✅ correct key
        );
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                let sapCalls = [];

                // ---------- CRM LOGIC ----------
                if (employeeId === "203") {
                    // 🔥 Fetch CRM1, CRM2, and app data in parallel
                    const [crm1Res, crm2Res, appRes] = await Promise.all([
                        axios.get(`${BASE_URL}/get_service_calls`),
                        axios.get(`${BASE_URL}/all_service_calls`),
                        axios.get(`${BASE_URL}/waiting_call_processed`),
                    ]);

                    // CRM1 calls
                    const crm1Calls = crm1Res.data.serviceCalls;

                    // Combine all CRM2 call types
                    const crm2Calls = [
                        ...(crm2Res.data.AllInstallationCalls || []),
                        ...(crm2Res.data.AllClinicalCalls || []),
                        ...(crm2Res.data.AllRadiologyCalls || []),
                        ...(crm2Res.data.AllOutOfWarrantyCalls || [])
                    ];


                    const crm2OpenCalls = crm2Calls.filter(call => call.Status === -1 || call.Status === -3);
                    const combined = [...crm1Calls, ...crm2OpenCalls];

                    // Remove duplicates based on ServiceCallID
                    sapCalls = Array.from(
                        new Map(combined.map(item => [item.ServiceCallID, item])).values()
                    );

                    // Merge with app data
                    mergeData(sapCalls, appRes.data.data);
                }

                else {
                    // 🔹 Single CRM logic
                    const crmId = employeeId === "640" ? 2 : 1;

                    const [sapRes, appRes] = await Promise.all([
                        axios.get(`${BASE_URL}/get_service_calls?id=${crmId}`),
                        axios.get(`${BASE_URL}/waiting_call_processed`),
                    ]);

                    mergeData(sapRes.data.serviceCalls, appRes.data.data);
                }

            } catch (error) {
                console.error("Error loading service data:", error);
            }
        }
        // ---------- MERGE FUNCTION ----------
        const mergeData = (sapData, appData) => {
            const appMap = new Map(
                appData.map(a => [String(a.serviceCallId), a])
            );

            const merged = sapData.map(sap => {
                const m = appMap.get(String(sap.ServiceCallID));

                return {
                    ServiceID: sap.ServiceCallID,
                    Subject: sap.Subject || m?.subject,
                    Name: m?.name,
                    Phone: m?.phone || sap.BPCellular,
                    CardCode: sap.CustomerCode,
                    Dealer: sap.CustomerName,
                    ItemCode: sap.ItemCode,
                    Item: sap.ItemDescription,
                    SerialNo: sap.InternalSerialNum || m?.serial_number,
                    Technician: sap.SupplementaryCode || "",
                    Date: sap.CreationDate,
                    NoOfDays: m?.noOfDays,
                    DCDate: m?.dc_date,
                    ShipState: m?.state,
                    Address: m?.address || sap.BPShipToAddress,
                    Room: sap.Room,
                    callOrderStatus: sap.callOrderStatus,
                    spareName: sap.spareName,
                    Priority: sap.Priority,
                    sapDetails: sap,
                    appDetails: m,
                };
            });

            setRows(merged);
            setCurrentRecords(merged);
        };

        loadData();
    }, [employeeId]);


    const renderFilterTypeBadges = (item) => {
        const filterTypes = getFilterTypeForServiceCall(item);
        return (
            <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1px",
                    alignItems: "flex-start",
                    width: "100%",
                    lineHeight: "1.1",
                }}
            >
                {filterTypes.map((filterType, index) => (
                    <FilterTypeBadge key={index} filterType={filterType}>
                        {getAbbreviatedFilterType(filterType)}
                    </FilterTypeBadge>
                ))}
            </div>
        );
    };

    const getFilterTypeForServiceCall = (item) => {
        const filterTypes = [];

        // Check due calls
        if (item.Room) {
            const roomDate = new Date(item.Room);
            if (roomDate < new Date()) {
                filterTypes.push("Due Calls");
            }
        }

        // Check LR Number
        if (item.callOrderStatus === "passed") {
            filterTypes.push("LR Number");
        }

        // Check Consumption Pending
        if (item.callOrderStatus === "Open") {
            filterTypes.push("Consumption Pending");
        }

        // Check Not Visited
        if (
            allTechnicianData?.some(
                (techItem) =>
                    techItem.status === "Not Visited" &&
                    techItem.serviceCallId === item.ServiceCallID
            )
        ) {
            filterTypes.push("Not Visited");
        }

        // Check Scheduled
        if (
            allTechnicianData?.some(
                (techItem) =>
                    techItem.status === "Scheduled" &&
                    techItem.serviceCallId === item.ServiceCallID
            )
        ) {
            filterTypes.push("Scheduled");
        }

        // Check Not Satisfied
        if (
            allCloseCallsData?.some(
                (closeItem) => closeItem.serviceCallId === item.ServiceCallID
            )
        ) {
            filterTypes.push("Not satisfied");
        }

        // Check No Closing Response
        if (
            noResponseData?.some(
                (closeItem) => closeItem.serviceCallId === item.ServiceCallID
            )
        ) {
            filterTypes.push("No Closing Response");
        }

        // Check Assign Technicians
        const hasNoTechnician = !allTechnicianData?.some(
            (techItem) => techItem.serviceCallId === item.ServiceCallID
        );
        const hasActivity =
            Array.isArray(item.ServiceCallActivities) &&
            item.ServiceCallActivities.length === 1;
        if (hasNoTechnician && hasActivity) {
            filterTypes.push("Assign Technicians");
        }

        // Check Spares Required
        if (item.spareName !== null && item.spareName !== undefined) {
            filterTypes.push("Spares Required");
        }

        // Check Priority levels
        if (item.Priority === "scp_High") {
            filterTypes.push("High Priority");
        } else if (item.Priority === "scp_Medium") {
            filterTypes.push("Medium Priority");
        } else if (item.Priority === "scp_Low") {
            filterTypes.push("Low Priority");
        }

        // Check Fresh Calls
        const isLR = item.callOrderStatus === "passed";
        const isPending = item.callOrderStatus === "Open";
        const isNotVisited = allTechnicianData?.some(
            (techItem) =>
                techItem.status === "Not Visited" &&
                techItem.serviceCallId === item.ServiceCallID
        );
        const isScheduled = allTechnicianData?.some(
            (techItem) =>
                techItem.status === "Scheduled" &&
                techItem.serviceCallId === item.ServiceCallID
        );
        const isNotSatisfied = allCloseCallsData?.some(
            (closeItem) => closeItem.serviceCallId === item.ServiceCallID
        );
        const noResponse = noResponseData?.some(
            (closeItem) => closeItem.serviceCallId === item.ServiceCallID
        );
        const hasSpares = item.spareName !== null && item.spareName !== undefined;

        if (
            !isLR &&
            !isPending &&
            !isNotVisited &&
            !isScheduled &&
            !isNotSatisfied &&
            !noResponse &&
            !hasSpares
        ) {
            filterTypes.push("Fresh Calls");
        }

        return filterTypes.length > 0 ? filterTypes : ["All Service Calls"];
    };




    const getAbbreviatedFilterType = (filterType) => {
        const abbreviations = {
            "Due Calls": "Due Calls",
            "LR Number": "LR Number",
            "Consumption Pending": "Consumption Pending",
            "Not Visited": "Not Visited",
            Scheduled: "Scheduled",
            "Not satisfied": "Not satisfied",
            "No Closing Response": "No Closing Response",
            "Assign Technicians": "Assign Technicians",
            "Spares Required": "Spares Required",
            "High Priority": "High Priority",
            "Medium Priority": "Medium Priority",
            "Low Priority": "Low Priority",
            "Fresh Calls": "Fresh Calls",
            "All Service Calls": "All Service Calls",
        };

        return abbreviations[filterType] || filterType;
    };


    //pagination
    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    // IMPORTANT: rename this (DO NOT call it currentRecords!)
    const paginatedRecords = filteredCalls.slice(indexOfFirstRecord, indexOfLastRecord);

    const totalPages = Math.ceil(filteredCalls.length / recordsPerPage);


    useEffect(() => {
        setCurrentPage(1);   // Reset to first page when search changes
    }, [searchTerm]);


    useEffect(() => {
        fetchCustomerUpdate();
    }, [selectedServiceCallID]);

    const fetchCustomerUpdate = async () => {
        if (!selectedServiceCallID) return;

        setCustomerUpdateLoading(true);
        console.log("selectedServiceCallID", selectedServiceCallID);
        try {
            const response = await axios.get(
                `${BASE_URL}/get_customer_update?id=${selectedServiceCallID}`
            );
            const updates = response.data;

            if (updates.length > 0) {
                const latestUpdate = updates.sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                )[0];

                console.log("latestUpdate", latestUpdate);
                setCustomerUpdate(latestUpdate);
            } else {
                setCustomerUpdate(null);
            }
        } catch (error) {
            console.error("Failed to fetch customer update:", error);
            setCustomerUpdate(null);
        } finally {
            setCustomerUpdateLoading(false);
        }
    };

    const handleSort = (column) => {
        let direction = "ascending";

        if (sortColumn === column && sortDirection === "ascending") {
            direction = "descending";
        }

        const sortedData = [...currentRecords].sort((a, b) => {
            const valA = a[column] ?? "";
            const valB = b[column] ?? "";

            // Date sorting
            if (column === "Date" || column === "DCDate") {
                return direction === "ascending"
                    ? new Date(valA) - new Date(valB)
                    : new Date(valB) - new Date(valA);
            }

            // Number sorting
            if (typeof valA === "number" && typeof valB === "number") {
                return direction === "ascending" ? valA - valB : valB - valA;
            }

            // String sorting
            return direction === "ascending"
                ? String(valA).localeCompare(String(valB))
                : String(valB).localeCompare(String(valA));
        });

        setSortColumn(column);
        setSortDirection(direction);
        setCurrentRecords(sortedData);
    };



    const handleAllocate = (record) => {
        setAllocateRecord(record);
        setAllocateModalOpen(true);
    };

    const handleCloseTechnicianModal = () => {
        setTechnicianModalOpen(false);
        fetchCustomerUpdate();
    };

    return (
        <div
            className={`sales-dashboard ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"
                }`}
            style={{
                backgroundColor: "rgba(242, 242, 242, 1.97)",
                overflowY: "scroll",
            }}
        >
            <div>
                <NotificationButton />
            </div>
            <div className="service-header">
                <h1 className="service-title">Service Calls</h1>

                <div className="service-right-section">
                    <div className="service-page-info">
                        Page: {filteredCalls.length === 0 ? 0 : indexOfFirstRecord + 1} -
                        {Math.min(indexOfLastRecord, filteredCalls.length)}
                        of {filteredCalls.length}
                    </div>


                    <div className="top-search-wrapper">
                        <input
                            type="text"
                            className="top-search-input"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                        <span className="top-search-icon">🔍</span>
                    </div>
                </div>
            </div>
            <Sidebar />
            <ActivityContainer>
                {loading ? (
                    <div style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: "60vh",
                        flexDirection: "column",
                        gap: "20px"
                    }}>
                        <div style={{
                            width: "60px",
                            height: "60px",
                            border: "5px solid #f3f3f3",
                            borderTop: "5px solid #3498db",
                            borderRadius: "50%",
                            animation: "spin 1s linear infinite"
                        }}></div>
                        <p style={{ fontSize: "16px", color: "#666" }}>Loading service calls...</p>
                        <style>{`
                            @keyframes spin {
                                0% { transform: rotate(0deg); }
                                100% { transform: rotate(360deg); }
                            }
                        `}</style>
                    </div>
                ) : (
                    <>
                {/* ----- Compact Table (cleaned & fixed) ----- */}
                <CompactTable
                    celled
                    sortable
                    compact
                    size="small"
                    style={{ width: "100%", tableLayout: "fixed", fontSize: "11px" }}
                >
                    <Table.Header>
                        <Table.Row>
                            <Table.HeaderCell
                                sorted={sortColumn === "ServiceID" ? sortDirection : null}
                                onClick={() => handleSort("ServiceID")}
                            >
                                Service ID
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Subject" ? sortDirection : null}
                                onClick={() => handleSort("Subject")}
                            >
                                Subject
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Name" ? sortDirection : null}
                                onClick={() => handleSort("Name")}
                            >
                                Name
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Phone" ? sortDirection : null}
                                onClick={() => handleSort("Phone")}
                            >
                                Phone
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "CardCode" ? sortDirection : null}
                                onClick={() => handleSort("CardCode")}
                            >
                                Card Code
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Dealer" ? sortDirection : null}
                                onClick={() => handleSort("Dealer")}
                            >
                                Dealer
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "ItemCode" ? sortDirection : null}
                                onClick={() => handleSort("ItemCode")}
                            >
                                ItemCode
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Item" ? sortDirection : null}
                                onClick={() => handleSort("Item")}
                            >
                                Item
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "SerialNo" ? sortDirection : null}
                                onClick={() => handleSort("SerialNo")}
                            >
                                Serial No
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Technician" ? sortDirection : null}
                                onClick={() => handleSort("Technician")}
                            >
                                Technician
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Date" ? sortDirection : null}
                                onClick={() => handleSort("Date")}
                            >
                                Date
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "NoOfDays" ? sortDirection : null}
                                onClick={() => handleSort("NoOfDays")}
                            >
                                No. Of Days
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "DCDate" ? sortDirection : null}
                                onClick={() => handleSort("DCDate")}
                            >
                                DC Date
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "ShipState" ? sortDirection : null}
                                onClick={() => handleSort("ShipState")}
                            >
                                ShipState
                            </Table.HeaderCell>

                            <Table.HeaderCell
                                sorted={sortColumn === "Address" ? sortDirection : null}
                                onClick={() => handleSort("Address")}
                            >
                                Address
                            </Table.HeaderCell>

                            <Table.HeaderCell>Filter Type</Table.HeaderCell>
                            <Table.HeaderCell>Action</Table.HeaderCell>
                        </Table.Row>
                    </Table.Header>



                    <Table.Body>
                        {paginatedRecords.map((r, i) => {
                            const id = r.ServiceID; // canonical id used everywhere
                            const isExpanded = expandedRows.includes(id);

                            return (
                                <React.Fragment key={id ?? i}>
                                    {/* main row */}
                                    <Table.Row>
                                        <Table.Cell>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    gap: "6px",
                                                    cursor: "pointer",
                                                }}
                                                onClick={() => handleOpenPriorityModal(r)}
                                            >
                                                {/* PRIORITY BADGE */}
                                                <span
                                                    style={{
                                                        padding: "3px 6px",
                                                        borderRadius: "25px",
                                                        fontSize: "10px",
                                                        fontWeight: "500",
                                                        textTransform: "uppercase",
                                                        letterSpacing: "0.5px",
                                                        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                                                        border: "2px solid",
                                                        ...getPriorityStylesPoppy(r.Priority),
                                                    }}
                                                >
                                                    {getPriorityText(r.Priority)}
                                                </span>

                                                {/* SERVICE ID */}
                                                <div style={{ marginTop: "6px", fontSize: "13px", fontWeight: 600 }}>
                                                    {id ?? "N/A"}
                                                </div>

                                                {/* ICONS */}
                                                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                                    {(() => {
                                                        const icons = [];
                                                        const activityDate = r.Room;
                                                        if (activityDate) {
                                                            const d = new Date(activityDate);
                                                            if (!isNaN(d)) {
                                                                if (d < new Date()) {
                                                                    icons.push(
                                                                        <span key="overdue" style={{ color: "red", fontSize: "14px" }} title={`Overdue since ${d.toLocaleString()}`}>
                                                                            ⚠️
                                                                        </span>
                                                                    );
                                                                }
                                                            }
                                                        }

                                                        if (r.callOrderStatus === "passed") {
                                                            // mark flag for LR modal
                                                            r._shouldOpenLRModal = true;
                                                            icons.push(
                                                                <span
                                                                    key="lr-pending"
                                                                    style={{
                                                                        color: "#92400e",
                                                                        backgroundColor: "#fef3c7",
                                                                        border: "1px solid #fcd34d",
                                                                        borderRadius: "9999px",
                                                                        padding: "4px 10px",
                                                                        fontSize: "13px",
                                                                        fontWeight: 500,
                                                                        display: "inline-flex",
                                                                        alignItems: "center",
                                                                    }}
                                                                >
                                                                    🚚 Pending
                                                                </span>
                                                            );
                                                        }

                                                        if (r.spareName) {
                                                            icons.push(
                                                                <ToolOutlined key="spares-icon" style={{ color: "#2563eb", fontSize: "16px" }} title="Spares Available" />
                                                            );
                                                        }

                                                        return icons;
                                                    })()}
                                                </div>

                                                {/* TOGGLE BUTTON */}

                                            </div>
                                        </Table.Cell>

                                        <Table.Cell>{r.Subject ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.Name ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.Phone ?? r.sapDetails?.BPCellular ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.CardCode ?? r.CustomerCode ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.Dealer ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.ItemCode ?? "--"}</Table.Cell>
                                        <Table.Cell style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            {r.Item ?? r.ItemDescription ?? "--"}
                                        </Table.Cell>
                                        <Table.Cell>{r.SerialNo ?? r.InternalSerialNum ?? "--"}</Table.Cell>
                                        <Table.Cell>{r.Technician ?? "--"}</Table.Cell>

                                        <Table.Cell>{r.Date ? new Date(r.Date).toLocaleDateString() : "--"}</Table.Cell>

                                        <Table.Cell>
                                            {r.Date
                                                ? (() => {
                                                    const date1 = new Date(r.Date);
                                                    const date2 = new Date();
                                                    const diff = Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));
                                                    return diff >= 0 ? `${diff} days` : "--";
                                                })()
                                                : "--"}
                                        </Table.Cell>

                                        <Table.Cell>
                                            {r.Date &&
                                                new Date(r.Date).toISOString().startsWith("1969-12-31") === false
                                                ? new Intl.DateTimeFormat("en-GB", {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "numeric",
                                                }).format(new Date(r.Date))
                                                : null}
                                        </Table.Cell>
                                        <Table.Cell>{r.ShipState ?? r.sapDetails?.BPShipToCode ?? "--"}</Table.Cell>
                                        <Table.Cell style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                            {r.Address ?? r.sapDetails?.BPShipToAddress ?? "--"}
                                        </Table.Cell>

                                        <Table.Cell>{renderFilterTypeBadges(r)}</Table.Cell>

                                        <Table.Cell>
                                            <Button
                                                type="default"
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    WaitingopenModal(r);
                                                }}
                                                style={{ fontSize: "9px", padding: "2px 4px", height: "20px", width: "100%" }}
                                            >
                                                Images
                                            </Button>

                                            <Button
                                                type="default"
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAllocate(r);
                                                }}
                                                style={{ fontSize: "9px", padding: "2px 4px", height: "20px", width: "100%", marginTop: 6 }}
                                            >
                                                Allocate
                                            </Button>
                                        </Table.Cell>
                                    </Table.Row>
                                </React.Fragment>
                            );
                        })}
                    </Table.Body>
                </CompactTable>

                {/* ----- modals (cleaned) ----- */}
                <PriorityModal isOpen={isPriorityModalOpen} onClose={() => setPriorityModalOpen(false)} row={selectedRow} onUpdate={handleUpdatePriority} />

                <AllocateEngineerModal
                    visible={allocateModalOpen}
                    onClose={() => setAllocateModalOpen(false)}
                    record={allocateRecord}
                    onSuccess={() => loadData()}
                />

                <Modal title={modalTitle} open={isModalVisible} onCancel={closeModal} footer={null} width={900}>
                    {modalLoading ? (
                        <div className="loader">
                            <label>Please wait...</label>
                            <div className="loading"></div>
                        </div>
                    ) : modalData && modalData.length > 0 ? (
                        <ActivitiesTable data={modalData} />
                    ) : (
                        <p>No activities found.</p>
                    )}
                </Modal>

                {isModalOpen && (
                    <div
                        style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            width: "100vw",
                            height: "100vh",
                            backgroundColor: "rgba(0, 0, 0, 0.5)",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            zIndex: 9999,
                            backdropFilter: "blur(5px)",
                        }}
                    >
                        <div style={{ background: "white", padding: 20, borderRadius: 12, boxShadow: "0px 5px 15px rgba(0,0,0,0.3)", width: 700, maxHeight: "90vh", overflowY: "auto", textAlign: "center" }}>
                            <h2>Media Files</h2>
                            {selectedCall ? (
                                <div>
                                    {(selectedCall.photo1 || selectedCall.photo2 || selectedCall.video) ? (
                                        <>
                                            <h3 style={{ marginTop: 20, marginBottom: 10 }}>Issue Images</h3>
                                            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
                                                {selectedCall.photo1 && <img src={`${BaseUrl}${selectedCall.photo1}`} alt="Photo 1" style={{ width: 150, height: 150, borderRadius: 8, cursor: "pointer" }} onClick={() => window.open(`${BaseUrl}${selectedCall.photo1}`, "_blank")} />}
                                                {selectedCall.photo2 && <img src={`${BaseUrl}${selectedCall.photo2}`} alt="Photo 2" style={{ width: 150, height: 150, borderRadius: 8, cursor: "pointer" }} onClick={() => window.open(`${BaseUrl}${selectedCall.photo2}`, "_blank")} />}
                                                {selectedCall.video && (
                                                    <video controls style={{ width: 150, height: 150, borderRadius: 8, cursor: "pointer" }} onClick={() => window.open(`${BaseUrl}${selectedCall.video}`, "_blank")}>
                                                        <source src={`${BaseUrl}${selectedCall.video}`} type="video/mp4" />
                                                        Your browser does not support the video tag.
                                                    </video>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        <div style={{ padding: 30, backgroundColor: "#f8f9fa", borderRadius: 8, margin: "20px 0" }}>
                                            <p style={{ fontSize: 16, color: "#6c757d" }}>No media files available for this service call.</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div style={{ padding: 30, backgroundColor: "#f8f9fa", borderRadius: 8, margin: "20px 0" }}>
                                    <p style={{ fontSize: 16, color: "#6c757d" }}>No media files available for this service call.</p>
                                </div>
                            )}

                            <button style={{ marginTop: 20, padding: "10px 20px", backgroundColor: "red", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }} onClick={() => setIsModalOpen(false)}>
                                Close
                            </button>
                        </div>
                    </div>
                )}
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    setCurrentPage={setCurrentPage}
                />
                </>
                )}
            </ActivityContainer>

        </div>


    );
};

export default Service;
