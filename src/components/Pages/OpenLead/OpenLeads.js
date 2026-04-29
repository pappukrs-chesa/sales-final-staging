import React, { useState, useEffect } from "react";
import Sidebar from "../../Sidebar/Sidebar";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import { X } from "react-feather";
import { useNavigate } from "react-router-dom";
import "./OpenLeads.css";
import NotificationButton from "../../../Notification/NotificationButton";
import axios from "axios";
import { FaExclamationTriangle, FaStar, FaHourglassHalf } from "react-icons/fa";
import { useAuth } from "../../../ContextAPI/AuthContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileDownload } from "@fortawesome/free-solid-svg-icons";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import NotFound from "../../ErrorBoundaries/NotFound";
import Loader from "../../Loader/Loader";
import pLimit from "p-limit";
import { usePoints } from "../../../ContextAPI/PointsContext";
import RewardCard from "../../Reward/RewardCard";
import moment from "moment";
import { Tooltip } from "react-tooltip";
import { BASE_URL } from '../../../config/apiConfig';

const OpenLeads = () => {
  const { isSidebarOpen } = useSidebar();
  const [leads, setLeads] = useState([]);
  const [sortBy, setSortBy] = useState("SequentialNo");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage] = useState(8);
  const [setIsViewDialogOpen] = useState(false);
  const [isLossDialogOpen, setIsLossDialogOpen] = useState(false);
  const [isWonDialogOpen, setIsWonDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [lossRemarks, setLossRemarks] = useState("");
  const [remarks, setRemarks] = useState("");
  const [lossType, setLossType] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [setWonType] = useState("");
  const navigate = useNavigate();
  const [expandedRows, setExpandedRows] = useState([]);
  const [salesOpportunity, setSalesOpportunity] = useState({});
  const [newFollowUpDate, setNewFollowUpDate] = useState("");
  const [newFollowUpAction, setNewFollowUpAction] = useState("");
  const salesEmpCache = {};
  const { user, token } = useAuth();
  const [filterType, setFilterType] = useState("all");
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [predictedClosingDates, setPredictedClosingDates] = useState({});
  const [loadingSalesOpportunities, setLoadingSalesOpportunities] =
    useState(false);
  const [isExportLoading, setIsExportLoading] = useState(false);
  const { addPointsToTable } = usePoints();
  const [showRewardCardOpenLead, setShowRewardCardOpenLead] = useState(false);
  const [earnedPointsOpenLead, setEarnedPointsOpenLead] = useState(0);
  const [stageKeys, setStageKeys] = useState([]);
  const [editedMaxLocalTotals, setEditedMaxLocalTotals] = useState({});

  const limit = pLimit(5);

  const storedUser = JSON.parse(sessionStorage.getItem("user"));
  const storedEmpCode = Number(storedUser?.employeeCode);

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, token, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storedStageKeys = sessionStorage.getItem("stageKeys");

        if (storedStageKeys) {
          setStageKeys(JSON.parse(storedStageKeys));
        } else {
          const response = await fetch(
            `${BASE_URL}/getStageKey`
          );
          if (!response.ok)
            throw new Error("Failed to fetch stage key definitions");

          const data = await response.json();
          const keys = data.stageKeys.value;

          sessionStorage.setItem("stageKeys", JSON.stringify(keys));
          setStageKeys(keys);
        }

        // Fetch Employees (Optional)
        const storedEmployees = sessionStorage.getItem("EmpDetails");
        if (!storedEmployees) {
          const empResponse = await fetch(
            `${BASE_URL}/sales_emp_names`
          );
          if (!empResponse.ok) throw new Error("Failed to fetch emp details");

          const empData = await empResponse.json();
          sessionStorage.setItem("EmpDetails", JSON.stringify(empData));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const toggleFollowUp = async (seqNo) => {
    // console.log("seqNo", seqNo);
    setLoadingSalesOpportunities(true);
    if (expandedRows.includes(seqNo)) {
      // console.log("expandedRows", expandedRows);
      setExpandedRows(expandedRows.filter((row) => row !== seqNo));
      setSalesOpportunity({});
      setLoadingSalesOpportunities(false);
    } else {
      setExpandedRows([seqNo]);
      setSalesOpportunity({});
      try {
        const storedLeads = sessionStorage.getItem("leadsWithDetails");
        if (!storedLeads) {
          throw new Error("No leads data found in session storage");
        }
        const leadsWithDetails = JSON.parse(storedLeads);
        const data = leadsWithDetails.find(
          (lead) => lead.SalesOpportunities.SequentialNo === seqNo
        );
        // console.log("data", data.SalesOpportunities);
        if (!data) {
          throw new Error("Lead not found");
        }

        setSalesOpportunity(data.SalesOpportunities);
        // console.log("Sales Opportunity Data:", data.SalesOpportunities);
        if (data.SalesOpportunities.SalesOpportunitiesLines.length > 0) {
          const initialRemarks =
            data.SalesOpportunities.SalesOpportunitiesLines.map(
              (line) => line.Remarks || ""
            );
          setRemarks(initialRemarks);

          const lastEntry =
            data.SalesOpportunities.SalesOpportunitiesLines[
              data.SalesOpportunities.SalesOpportunitiesLines.length - 1
            ];
          setNewFollowUpAction(lastEntry.StageKey);
          // console.log("lastentrystage", lastEntry.StageKey);
          setNewFollowUpDate(
            lastEntry.ClosingDate ? lastEntry.ClosingDate.split("T")[0] : ""
          );
          // console.log("lastentrydate", lastEntry.ClosingDate ? lastEntry.ClosingDate.split("T")[0] : "");
        }
      } catch (error) {
        console.error("Error fetching sales opportunity lines:", error);
        setSalesOpportunity({});
      } finally {
        setLoadingSalesOpportunities(false);
      }
    }
  };

  const stateCodeMap = {
    AN: { name: "Andaman and Nicobar Islands", zone: 2 },
    AP: { name: "Andhra Pradesh", zone: 2 },
    AR: { name: "Arunachal Pradesh", zone: 4 },
    AS: { name: "Assam", zone: 4 },
    BR: { name: "Bihar", zone: 4 },
    CG: { name: "Chhattisgarh", zone: 5 },
    CH: { name: "Chandigarh", zone: 3 },
    DN: { name: "Dadra and Nagar Haveli", zone: 1 },
    DD: { name: "Daman and Diu", zone: 1 },
    DL: { name: "Delhi", zone: 3 },
    GA: { name: "Goa", zone: 1 },
    GJ: { name: "Gujarat", zone: 1 },
    HR: { name: "Haryana", zone: 3 },
    HP: { name: "Himachal Pradesh", zone: 3 },
    JK: { name: "Jammu and Kashmir", zone: 3 },
    JH: { name: "Jharkhand", zone: 4 },
    KT: { name: "Karnataka", zone: 2 },
    KL: { name: "Kerala", zone: 2 },
    LD: { name: "Lakshadweep", zone: 2 },
    MP: { name: "Madhya Pradesh", zone: 5 },
    MH: { name: "Maharashtra", zone: 1 },
    MN: { name: "Manipur", zone: 4 },
    ML: { name: "Meghalaya", zone: 4 },
    MZ: { name: "Mizoram", zone: 4 },
    NL: { name: "Nagaland", zone: 4 },
    NP: { name: "Nepal", zone: 4 },
    OD: { name: "Odisha", zone: 4 },
    PN: { name: "Punjab", zone: 3 },
    PY: { name: "Puducherry", zone: 2 },
    RJ: { name: "Rajasthan", zone: 3 },
    SK: { name: "Sikkim", zone: 4 },
    TN: { name: "Tamil Nadu", zone: 2 },
    TS: { name: "Telangana", zone: 2 },
    TR: { name: "Tripura", zone: 4 },
    UK: { name: "Uttarakhand", zone: 3 },
    UP: { name: "Uttar Pradesh", zone: 3 },
    WB: { name: "West Bengal", zone: 4 },
  };

  const handleFollowUpDateChange = (e) => {
    setNewFollowUpDate(e.target.value);
  };

  const handleFollowUpActionChange = (e) => {
    const selectedValue = Number(e.target.value);
    console.log("selectedValue", selectedValue);
    const stageOccurrences = salesOpportunity.SalesOpportunitiesLines.filter(
      (line) => line.StageKey === selectedValue
    ).length;

    if (selectedValue === 17 && stageOccurrences >= 3) {
      toast.error("Stage RNR can only be repeated up to 3 times.");
      return;
    }

    if (stageOccurrences > 0 && selectedValue !== 17) {
      toast.error("Selected stage already exists");
      return;
    }
    setNewFollowUpAction(selectedValue);
  };

  const handleRemarksChange = (value, lineIndex) => {
    const newRemarks = [...remarks];
    newRemarks[lineIndex] = value;
    setRemarks(newRemarks);
  };

  const handleViewClick = (lead) => {
    console.log("lead", lead);
    navigate(`/lead/${lead.SalesOpportunities.SequentialNo}`, {
      state: { lead },
    });
  };

  const handleLossSubmit = () => {
    console.log("Loss details submitted:", {
      ...selectedLead,
      lossRemarks,
      lossType,
    });
    closeDialog();
  };

  const closeDialog = () => {
    setIsViewDialogOpen(false);
    setIsLossDialogOpen(false);
    setIsWonDialogOpen(false);
    setSelectedLead(null);
  };

  const role = sessionStorage.getItem("role");

  const fetchLeads = async () => {
    try {
      const currentSalesPerson = sessionStorage.getItem("sales_person");

      if (!currentSalesPerson || !role) {
        throw new Error("Salesperson or role not found in session storage.");
      }

      const [leadsResponse, teamMembersResponse] = await Promise.all([
        fetch(`${BASE_URL}/open_leads`),
        role === "coordinator"
          ? fetch(`${BASE_URL}/all_sales_employees_info`)
          : Promise.resolve(null),
      ]);

      if (!leadsResponse.ok) {
        throw new Error("Failed to fetch leads data");
      }

      const data = await leadsResponse.json();
      const extractedLeads = data.value.filter(
        (item) => item.SalesOpportunities.InterestLevel !== 5
      );

      const salesEmpDetails =
        JSON.parse(sessionStorage.getItem("EmpDetails")) || {};
      const salesEmpMap = new Map(
        Object.entries(salesEmpDetails).map(([key, value]) => [
          value.SalesPersonCode,
          value.SalesEmpName,
        ])
      );

      const ordersWithSalesEmpNames = extractedLeads.map((lead) => ({
        ...lead,
        salesEmployeeName:
          salesEmpMap.get(lead.SalesOpportunities.SalesPerson) || "Unknown",
      }));

      let teamMemberNames = null;
      if (role === "coordinator" && teamMembersResponse) {
        const allEmployees = await teamMembersResponse.json();
        const cleanSP = currentSalesPerson.trim().toLowerCase();
        const coordinatorId = {
          "atoofa habib": 1,
          "sangeetha k": 2,
          "samrin": 3,
        }[cleanSP];

        const teamMembers = allEmployees.filter((staff) => {
          const staffCoordinator = Number(staff.coordinator);
          const staffUsernameLower = staff.username
            ? staff.username.toLowerCase()
            : "";
          return (
            staffCoordinator === coordinatorId ||
            staffUsernameLower === cleanSP
          );
        });

        teamMemberNames = teamMembers.map((m) =>
          m.username.trim().toLowerCase()
        );
      }

      // Cache the unfiltered leads (with salesEmployeeName) so re-filtering works correctly
      sessionStorage.setItem("leadsWithDetails", JSON.stringify(ordersWithSalesEmpNames));

      const filteredLeads = filterLeadsByRole(
        ordersWithSalesEmpNames,
        role,
        currentSalesPerson,
        teamMemberNames
      );
      setLeads(filteredLeads);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to fetch orders. Please try again later.");
    } finally {
      setIsLoading(false);
      setError(null);
    }
  };

  const filterLeadsByRole = (leads, role, currentSalesPerson, teamMemberNames = null) => {
    const cleanSalesPerson = currentSalesPerson
      ? currentSalesPerson.trim().toLowerCase()
      : "";
    switch (role) {
      case "sale_staff":
        return leads.filter(
          (lead) =>
            lead.salesEmployeeName &&
            lead.salesEmployeeName.toLowerCase() ===
              cleanSalesPerson
        );
      case "coordinator":
        if (teamMemberNames && teamMemberNames.length > 0) {
          return leads.filter(
            (lead) =>
              lead.salesEmployeeName &&
              teamMemberNames.includes(
                lead.salesEmployeeName.trim().toLowerCase()
              )
          );
        } else {
          return leads.filter(
            (lead) =>
              lead.salesEmployeeName &&
              lead.salesEmployeeName.trim().toLowerCase() === cleanSalesPerson
          );
        }
      case "telecaller":
        return leads;
      case "sale_head":
      default:
        return leads;
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  if (error) {
    sessionStorage.removeItem("leadsWithDetails");
    return <NotFound />;
  }

  const calculateDueDays = (lead) => {
    const closingDateStr =
      lead.SalesOpportunities.SalesOpportunitiesLines?.[
        lead.SalesOpportunities.SalesOpportunitiesLines.length - 1
      ]?.ClosingDate;

    if (!closingDateStr) return -999; // Put "No Follow-up" items at the end

    const closingDate = new Date(closingDateStr);
    const today = new Date();
    const timeDiff = today.getTime() - closingDate.getTime();
    const daysOverdue = Math.floor(timeDiff / (1000 * 3600 * 24));

    // Return negative values for future dates, positive for overdue
    return daysOverdue;
  };

  const sortLeads = (leads, sortBy, sortOrder) => {
    return leads.sort((a, b) => {
      let valueA, valueB;

      if (sortBy === "dueDays") {
        // Special handling for due days sorting
        valueA = calculateDueDays(a);
        valueB = calculateDueDays(b);
      } else if (
        sortBy === "CardName" ||
        sortBy === "Cellular" ||
        sortBy === "BillToState" ||
        sortBy === "City"
      ) {
        valueA = (a.BusinessPartners[sortBy] || a[sortBy] || "")
          .toString()
          .toLowerCase();
        valueB = (b.BusinessPartners[sortBy] || b[sortBy] || "")
          .toString()
          .toLowerCase();
      } else if (sortBy === "SequentialNo" || sortBy === "MaxLocalTotal") {
        valueA = a.SalesOpportunities[sortBy] || a[sortBy] || "";
        valueB = b.SalesOpportunities[sortBy] || b[sortBy] || "";
      } else {
        valueA = (a.SalesOpportunities[sortBy] || a[sortBy] || "")
          .toString()
          .toLowerCase();
        valueB = (b.SalesOpportunities[sortBy] || b[sortBy] || "")
          .toString()
          .toLowerCase();
      }

      if (sortOrder === "asc") {
        return valueA > valueB ? 1 : -1;
      } else {
        return valueA < valueB ? 1 : -1;
      }
    });
  };

  const toggleSortOrder = (key) => {
    const newSortOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newSortOrder);
    setSortBy(key);
    setLeads(sortLeads([...leads], key, newSortOrder));
  };

  const nowDate = new Date();
  const formattedDate = `${nowDate.getFullYear()}-${
    nowDate.getMonth() + 1
  }-${nowDate.getDate()}`;

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const allEntriesCount = leads.length;

  const formattedISODate = moment(formattedDate, "YYYY-M-D").format(
    "YYYY-MM-DD"
  );
  // console.log("formattedISODate",formattedISODate)

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const forecastedLeadsCount = leads.filter((lead) => {
    const opportunity = lead.SalesOpportunities;
    if (
      opportunity &&
      opportunity.OpportunityName &&
      opportunity.PredictedClosingDate
    ) {
      const closingDate = new Date(opportunity.PredictedClosingDate);
      return (
        closingDate.getMonth() === currentMonth &&
        closingDate.getFullYear() === currentYear
      );
    }
    return false;
  }).length;

  const dueLeadsCount = leads.filter((lead) => {
    if (
      lead.SalesOpportunities &&
      Array.isArray(lead.SalesOpportunities.SalesOpportunitiesLines) &&
      lead.SalesOpportunities.SalesOpportunitiesLines.length > 0
    ) {
      const lastLine =
        lead.SalesOpportunities.SalesOpportunitiesLines[
          lead.SalesOpportunities.SalesOpportunitiesLines.length - 1
        ];
      return moment(lastLine.ClosingDate, "YYYY-MM-DD").isBefore(
        formattedISODate
      );
    }
    return false;
  }).length;
  // console.log("dueLeadsCount",dueLeadsCount)

  const filteredLeads = leads
    .filter((lead) => {
      if (
        !lead.SalesOpportunities ||
        !Array.isArray(lead.SalesOpportunities.SalesOpportunitiesLines) ||
        lead.SalesOpportunities.SalesOpportunitiesLines.length === 0
      ) {
        return false;
      }

      const lastLine =
        lead.SalesOpportunities.SalesOpportunitiesLines[
          lead.SalesOpportunities.SalesOpportunitiesLines.length - 1
        ];
      const isOldEntry =
        new Date(lastLine.ClosingDate) < new Date(formattedDate);
      const hasOpportunityName = !!lead.SalesOpportunities.OpportunityName;

      if (filterType === "old") {
        return isOldEntry;
      } else if (filterType === "forecasted") {
        const predictedDate = lead.SalesOpportunities?.PredictedClosingDate;
        if (!hasOpportunityName || !predictedDate) return false;

        const closingDate = new Date(predictedDate);
        return (
          closingDate.getMonth() === currentMonth &&
          closingDate.getFullYear() === currentYear
        );
      } else {
        return true;
      }
    })
    .filter((lead) => {
      const searchTermLower = searchTerm.toLowerCase();
      return (
        (lead.SalesOpportunities?.SequentialNo &&
          lead.SalesOpportunities.SequentialNo.toString()
            .toLowerCase()
            .includes(searchTermLower)) ||
        (lead.salesEmployeeName &&
          lead.salesEmployeeName.toLowerCase().includes(searchTermLower)) ||
        (lead.BusinessPartners?.CardName &&
          lead.BusinessPartners.CardName.toLowerCase().includes(
            searchTermLower
          )) ||
        (lead.BusinessPartners?.Cellular &&
          lead.BusinessPartners.Cellular.toLowerCase().includes(
            searchTermLower
          )) ||
        (lead.BusinessPartners?.BillToState &&
          stateCodeMap[lead.BusinessPartners.BillToState]?.name
            .toLowerCase()
            .includes(searchTermLower)) ||
        (lead.SalesOpportunities?.InterestLevel &&
          lead.SalesOpportunities.InterestLevel.toString()
            .toLowerCase()
            .includes(searchTermLower))
      );
    });

  const indexOfLastLead = currentPage * entriesPerPage;
  const indexOfFirstLead = indexOfLastLead - entriesPerPage;
  const currentLeads = filteredLeads.slice(indexOfFirstLead, indexOfLastLead);

  const renderPagination = () => {
    const totalPages = Math.ceil(filteredLeads.length / entriesPerPage);
    const displayPages = 3;

    const generatePaginationButtons = () => {
      let buttons = [];
      if (totalPages <= 1) return buttons;

      if (currentPage > 1) {
        buttons.push(
          <button key="prev" onClick={() => handlePageChange(currentPage - 1)}>
            Prev
          </button>
        );
      }

      for (let i = 1; i <= totalPages; i++) {
        if (
          i <= displayPages ||
          i > totalPages - displayPages ||
          (i >= currentPage - 1 && i <= currentPage + 1)
        ) {
          buttons.push(
            <button
              key={i}
              onClick={() => handlePageChange(i)}
              className={i === currentPage ? "active" : ""}
            >
              {i}
            </button>
          );
        } else if (
          (i === displayPages + 1 && currentPage > displayPages + 1) ||
          (i === totalPages - displayPages &&
            currentPage < totalPages - displayPages)
        ) {
          buttons.push(<span key={i}>...</span>);
        }
      }

      if (currentPage < totalPages) {
        buttons.push(
          <button key="next" onClick={() => handlePageChange(currentPage + 1)}>
            Next
          </button>
        );
      }

      return buttons;
    };

    const paginationButtons = generatePaginationButtons();

    return <div className="pagination">{paginationButtons}</div>;
  };

  const getLastIndex = () => {
    return salesOpportunity?.SalesOpportunitiesLines.length;
  };

  const patchFollowUp = async (lineNumber, remarks, SequentialNo) => {
    let loadingToastId;
    try {
      // console.log("line number", lineNumber, remarks, SequentialNo);
      const lastLineIndex = getLastIndex();
      const lastLine =
        salesOpportunity.SalesOpportunitiesLines[
          salesOpportunity.SalesOpportunitiesLines.length - 1
        ];

      const isoDate = new Date(newFollowUpDate).toISOString();
      const newDate = `${isoDate.split("T")[0]}T00:00:00Z`;
      const selectedCloseDate = new Date(newFollowUpDate);
      const today = new Date();
      if (selectedCloseDate < today) {
        toast.error("The follow-up date must be a future date.");
        return;
      }
      if (!newFollowUpAction) {
        toast.error("Please select a valid stage before submitting.");
        return;
      }
      const newFollowUpActionNumber = Number(newFollowUpAction);

      const stageOccurrences = salesOpportunity.SalesOpportunitiesLines.filter(
        (line) => line.StageKey === newFollowUpActionNumber
      ).length;

      if (newFollowUpActionNumber === 17 && stageOccurrences >= 3) {
        toast.error("Stage RNR can only be repeated up to 3 times.");
        return;
      }

      if (stageOccurrences > 0 && newFollowUpActionNumber !== 17) {
        toast.error("Selected stage already exists");
        return;
      }

      const previousActions = salesOpportunity.SalesOpportunitiesLines.map(
        (line) => line.StageKey
      );
      // console.log("previousActions", previousActions, newFollowUpActionNumber);
      // console.log(
      //   "previousActions",
      //   previousActions.includes(newFollowUpActionNumber)
      // );
      if (
        newFollowUpActionNumber === 17 &&
        previousActions.filter((key) => key === 17).length >= 3
      ) {
        toast.error("Stage RNR can only be repeated up to 3 times.");
        return;
      }

      if (
        previousActions.includes(newFollowUpActionNumber) &&
        newFollowUpActionNumber !== 17
      ) {
        toast.error("This follow-up stage has already been added.");
        return;
      }

      loadingToastId = toast.loading("Updating follow-up details...");

      const arr = [
        {
          sequenceId: SequentialNo,
          LineNumber: lastLineIndex,
          startDate: lastLine.ClosingDate,
          closeDate: newDate,
          stageKey: newFollowUpAction,
          totalPrice: lineNumber.MaxLocalTotal,
          remarks: remarks,
        },
      ];

      // console.log(arr);

      //  return
      const points = 25;
      const activityType = 4;

      const response = await axios.patch(
        `${BASE_URL}/patch_followup`,
        arr
      );
      if (response.status === 200) {
        sessionStorage.removeItem("leadsWithDetails");
        toast.success("Follow-up details updated successfully", {
          id: loadingToastId,
        });
        setRemarks("");
        await toggleFollowUp(SequentialNo);
        const pointsAdded = await addPointsToTable(points, activityType);
        if (pointsAdded) {
          setEarnedPointsOpenLead(points);
          setShowRewardCardOpenLead(true);
          setSearchTerm("");
          await fetchLeads();
        } else {
          setEarnedPointsOpenLead(points);
          setShowRewardCardOpenLead(false);
          setSearchTerm("");
          await fetchLeads();
        }
      } else {
        throw new Error("Failed to update follow-up details");
      }
    } catch (error) {
      toast.error(`Error updating follow-up details: ${error.message}`, {
        id: loadingToastId,
      });
    }
  };

  const handleExport = async () => {
    if (!Array.isArray(leads) || leads.length === 0) {
      toast.error("No data to export or data is not an array");
      return;
    }

    const toastId = toast.loading("Exporting data, please wait...");
    setIsExportLoading(true);

    try {
      const formattedData = await Promise.all(
        leads.map(async (lead) => {
          // Determine filter status for each lead
          const hasValidSalesOpportunities =
            lead.SalesOpportunities &&
            Array.isArray(lead.SalesOpportunities.SalesOpportunitiesLines) &&
            lead.SalesOpportunities.SalesOpportunitiesLines.length > 0;

          let isDueLead = false;
          let isForecastedLead = false;
          let dueDays = "N/A";

          if (hasValidSalesOpportunities) {
            const lastLine =
              lead.SalesOpportunities.SalesOpportunitiesLines[
                lead.SalesOpportunities.SalesOpportunitiesLines.length - 1
              ];

            const closingDate = moment(lastLine.ClosingDate, "YYYY-MM-DD");
            const today = moment(formattedISODate, "YYYY-MM-DD");

            if (closingDate.isValid()) {
              dueDays = today.diff(closingDate, "days");
              // Positive = overdue, Negative = days left, 0 = today
            }

            isDueLead = closingDate.isBefore(today);
            isForecastedLead = !!lead.SalesOpportunities.OpportunityName;
          }

          // Determine primary category (priority: Due > Forecasted > All)
          let leadCategory = "All Leads";
          if (isDueLead) {
            leadCategory = "Due Leads";
          } else if (isForecastedLead) {
            leadCategory = "Forecasted Leads";
          }

          // Additional status indicators
          let statusIndicators = [];
          if (isDueLead) statusIndicators.push("Due");
          if (isForecastedLead) statusIndicators.push("Forecasted");
          if (statusIndicators.length === 0) statusIndicators.push("Regular");

          return {
            SequentialNo: lead.SalesOpportunities.SequentialNo,
            StartDate: lead.SalesOpportunities.StartDate,
            SalesEmployeeName: lead.salesEmployeeName,
            PredictedClosingDate: lead.SalesOpportunities.PredictedClosingDate,
            InterestLevel: lead.SalesOpportunities.InterestLevel,
            CardName: lead.BusinessPartners.CardName,
            Cellular: lead.BusinessPartners.Cellular,
            City: lead.BusinessPartners.City,
            State: stateCodeMap[lead.BusinessPartners.BillToState]?.name,
            Zone: stateCodeMap[lead.BusinessPartners.BillToState]?.zone,
            Address: lead.BusinessPartners.Address,
            Remarks: lead.SalesOpportunities.Remarks,
            MaxLocalTotal: lead.SalesOpportunities.MaxLocalTotal,
            Source: lead.SalesOpportunities.Source,
            ProductInterested: Array.isArray(
              lead.SalesOpportunities.SalesOpportunitiesInterests
            )
              ? lead.SalesOpportunities.SalesOpportunitiesInterests.map(
                  (interest) => interest.InterestDescription
                ).join(", ")
              : "No Interests",
            Status: lead.SalesOpportunities.Status === "O" ? "Open" : "Unknown",
            FollowUpRemarks:
              lead.SalesOpportunities.SalesOpportunitiesLines &&
              lead.SalesOpportunities.SalesOpportunitiesLines.length > 0
                ? lead.SalesOpportunities.SalesOpportunitiesLines[
                    lead.SalesOpportunities.SalesOpportunitiesLines.length - 1
                  ].Remarks
                : "No Remarks",
            LeadCategory: leadCategory,
            FilterStatus: statusIndicators.join(", "),
            DueDays:
              dueDays === "N/A"
                ? "N/A"
                : dueDays > 0
                  ? `${dueDays} day${dueDays !== 1 ? "s" : ""} overdue`
                  : dueDays < 0
                    ? `${Math.abs(dueDays)} day${Math.abs(dueDays) !== 1 ? "s" : ""} left`
                    : "Due Today",
          };
        })
      );

      const worksheet = XLSX.utils.json_to_sheet(formattedData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");

      XLSX.writeFile(workbook, "leads.xlsx");

      toast.success("Data exported successfully!");
    } catch (error) {
      console.error("Error during export:", error);
      toast.error("Failed to export data. Please try again.");
    } finally {
      toast.dismiss(toastId);
      setIsExportLoading(false);
    }
  };

  const handleSelectLead = (sequentialNo) => {
    // console.log("sequentialNo", sequentialNo);
    setSelectedLeads((prevSelected) => {
      // console.log("prevSelected", prevSelected);
      const isSelected = prevSelected.some(
        (lead) => lead.SalesOpportunities.SequentialNo === sequentialNo
      );
      if (isSelected) {
        return prevSelected.filter(
          (lead) => lead.SalesOpportunities.SequentialNo !== sequentialNo
        );
      } else {
        const selectedLead = leads.find(
          (lead) => lead.SalesOpportunities.SequentialNo === sequentialNo
        );
        // console.log([...prevSelected, selectedLead])
        return [...prevSelected, selectedLead];
      }
    });
  };

  const handleDateChange = (sequentialNo, newDate) => {
    // console.log("newDate", newDate, sequentialNo);
    setPredictedClosingDates((prevDates) => ({
      ...prevDates,
      [sequentialNo]: newDate,
    }));

    setSelectedLeads((prevSelected) =>
      prevSelected.map((lead) =>
        Number(lead.SalesOpportunities.SequentialNo) === sequentialNo
          ? { ...lead, PredictedClosingDate: newDate }
          : lead
      )
    );
  };

  const handleMaxLocalTotalChange = (sequentialNo, newTotal) => {
    setEditedMaxLocalTotals((prevData) => ({
      ...prevData,
      [sequentialNo]: newTotal,
    }));

    setSelectedLeads((prevSelected) =>
      prevSelected.map((lead) =>
        Number(lead.SalesOpportunities.SequentialNo) === sequentialNo
          ? { ...lead, MaxLocalTotal: newTotal }
          : lead
      )
    );
  };

  const isValidDate = (dateString) => {
    const date = new Date(dateString);
    const currentDate = new Date();
    return !isNaN(date) && date >= currentDate;
  };

  const handleForecastLead = async () => {
    const loadingToast = toast.loading("Forecasting leads...");
    const userData = JSON.parse(sessionStorage.getItem("user"));
    const target = userData.target;
    const employeeId = sessionStorage.getItem("employeeID");
    try {
      // console.log("selectedLeads", selectedLeads);
      const promises = selectedLeads.map((leadObj) => {
        const sequentialNo = leadObj.SalesOpportunities.SequentialNo;
        const predictedClosingDate = leadObj.PredictedClosingDate;
        // console.log("predictedClosingDate", predictedClosingDate);
        const lead = selectedLeads.find(
          (lead) => lead.SalesOpportunities.SequentialNo === sequentialNo
        );
        if (!lead) {
          console.error(`Lead not found for SequentialNo ${sequentialNo}`);
          return Promise.reject(
            `Lead not found for SequentialNo ${sequentialNo}`
          );
        }
        // console.log("lead", lead);
        const existingOpportunityName = lead.SalesOpportunities.OpportunityName;

        // if (!isValidDate(predictedClosingDate)) {
        //   console.error(
        //     `Invalid date for SequentialNo ${sequentialNo}: ${predictedClosingDate}`
        //   );
        //   return Promise.reject(
        //     `Invalid date for SequentialNo ${sequentialNo}`
        //   );
        // }
        if (!lead.MaxLocalTotal) {
          return Promise.reject(`Please enter a value`);
        }
        const currentDate = new Date().toISOString();
        const forecastInfo = existingOpportunityName
          ? `old ${currentDate}`
          : `new ${currentDate}`;
        // console.log("forecastInfo", forecastInfo);
        // console.log("editedMaxLocalTotals", editedMaxLocalTotals)
        const data = {
          SequentialNo: sequentialNo,
          PredictedClosingDate: predictedClosingDate,
          forecastInfo: forecastInfo,
          customerName: lead.BusinessPartners.CardName,
          value: lead.MaxLocalTotal,
          salesEmployee: lead.salesEmployeeName,
          stage: lead.SalesOpportunities.InterestLevel,
          target: target,
          employeeId: employeeId,
        };
        // console.log("data", data);
        // return
        return axios.patch(
          `${BASE_URL}/patch_LeadDueDate`,
          {
            SequentialNo: sequentialNo,
            PredictedClosingDate: predictedClosingDate,
            forecastInfo: forecastInfo,
            customerName: lead.BusinessPartners.CardName,
            value: lead.MaxLocalTotal,
            salesEmployee: lead.salesEmployeeName,
            stage: lead.SalesOpportunities.InterestLevel,
            target: target,
            employeeId: employeeId,
          }
        );
      });
      // return
      await Promise.all(promises);
      toast.success("All leads forecasted successfully!");
      sessionStorage.removeItem("leadsWithDetails");
      sessionStorage.removeItem("leadsData");
      window.location.reload();
      // console.log("Forecasting leads:", selectedLeads);
    } catch (error) {
      console.error("Error forecasting leads:", error);
      toast.error(`Error forecasting leads: ${error.message || error}`);
    } finally {
      toast.dismiss(loadingToast);
    }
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
          <div className="header" style={{ marginTop: "-20px" }}>
            <h1
              className="company-name1"
              style={{ position: "relative", top: "-5px", left: "23px" }}
            >
              Open Leads
            </h1>
            <br />
          </div>
          <div className="search-filter-container">
            <div className="filter-oldornew">
              <button
                className={filterType === "all" ? "active-filter" : ""}
                onClick={() => setFilterType("all")}
              >
                All Entries ({allEntriesCount})
              </button>
              <button
                className={filterType === "old" ? "active-filter" : ""}
                onClick={() => {
                  setFilterType("old"), setCurrentPage(1);
                }}
              >
                Due Leads ({dueLeadsCount})
              </button>
              <button
                className={filterType === "forecasted" ? "active-filter" : ""}
                onClick={() => {
                  setFilterType("forecasted");
                  setCurrentPage(1);
                }}
              >
                Forecasted Leads ({forecastedLeadsCount})
              </button>
              {selectedLeads.length > 0 && (
                <button
                  className="forecast-lead-button"
                  onClick={handleForecastLead}
                >
                  Forecast Lead
                </button>
              )}
            </div>
            <div
              className="search-bar-container"
              style={{
                left: "28%",
                marginTop: "0px",
                margin: "0px",
              }}
            >
              <input
                type="text"
                placeholder=" Search by SequentialNo..."
                className="search-bar"
                value={searchTerm}
                onChange={handleSearchChange}
              />
              {searchTerm && (
                <X className="clear-icon" onClick={() => setSearchTerm("")} />
              )}
            </div>
            <button
              onClick={handleExport}
              className="export-button"
              style={{
                cursor: isExportLoading ? "not-allowed" : "pointer",
                marginLeft: "-40px",
              }}
            >
              <FontAwesomeIcon
                icon={faFileDownload}
                style={{ marginRight: "8px" }}
              />
              {isExportLoading ? "Exporting..." : "Export"}
            </button>
          </div>
          <div className="leads-table">
            <table className="leads-table">
              <thead>
                <tr>
                  <th>Select</th>
                  <th onClick={() => toggleSortOrder("SequentialNo")}>
                    Sequential No
                    {sortBy === "SequentialNo" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("StartDate")}>
                    Start Date{" "}
                    {sortBy === "StartDate" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("dueDays")}>
                    Due Days{" "}
                    {sortBy === "dueDays" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("salesEmployeeName")}>
                    Sales Emp Name{" "}
                    {sortBy === "salesEmployeeName" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("PredictedClosingDate")}>
                    Predicted Closing Date{" "}
                    {sortBy === "PredictedClosingDate" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("InterestLevel")}>
                    Interest Level{" "}
                    {sortBy === "InterestLevel" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("Source")}>
                    Source{" "}
                    {sortBy === "Source" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("CardName")}>
                    Customer Name{" "}
                    {sortBy === "CardName" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("Cellular")}>
                    Phone{" "}
                    {sortBy === "Cellular" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("City")}>
                    City{" "}
                    {sortBy === "City" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("BillToState")}>
                    State{" "}
                    {sortBy === "BillToState" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  {/* <th onClick={() => toggleSortOrder("Zone")}>
                    Zone{" "}
                    {sortBy === "Zone" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th> */}
                  <th onClick={() => toggleSortOrder("Remarks")}>
                    Remarks{" "}
                    {sortBy === "Remarks" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("MaxLocalTotal")}>
                    Expected Price{" "}
                    {sortBy === "MaxLocalTotal" &&
                      (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => toggleSortOrder("Status")}>
                    Status{" "}
                    {sortBy === "Status" && (sortOrder === "asc" ? "↑" : "↓")}
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="15" style={{ minHeight: "900px" }}>
                      <div
                        className="spinner"
                        style={{ marginBottom: "150px" }}
                      ></div>
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="15">{error}</td>
                  </tr>
                ) : currentLeads.length === 0 ? (
                  <tr>
                    <td colSpan="15">No leads found.</td>
                  </tr>
                ) : (
                  currentLeads.map((lead) => (
                    <React.Fragment key={lead.SalesOpportunities.SequentialNo}>
                      <tr>
                        <td
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            handleSelectLead(
                              lead.SalesOpportunities.SequentialNo
                            )
                          }
                        >
                          <input
                            type="checkbox"
                            checked={selectedLeads.some(
                              (selectedLead) =>
                                selectedLead.SalesOpportunities.SequentialNo ===
                                lead.SalesOpportunities.SequentialNo
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            onChange={() =>
                              handleSelectLead(
                                lead.SalesOpportunities.SequentialNo
                              )
                            }
                          />
                        </td>
                        <td>
                          <div className="table-header">
                            {lead.SalesOpportunities.SequentialNo}

                            {/* Show Exclamation Icon if Closing Date is in the past */}
                            {(() => {
                              const closingDateStr =
                                lead.SalesOpportunities.SalesOpportunitiesLines[
                                  lead.SalesOpportunities
                                    .SalesOpportunitiesLines.length - 1
                                ]?.ClosingDate;

                              const closingDate = new Date(closingDateStr);
                              const today = new Date();
                              const timeDiff =
                                today.getTime() - closingDate.getTime();
                              const daysOverdue = Math.floor(
                                timeDiff / (1000 * 3600 * 24)
                              );

                              if (closingDate < today) {
                                return (
                                  <>
                                    <FaExclamationTriangle
                                      className="error-icon"
                                      data-tooltip-id={`tooltip-${lead.SalesOpportunities.SequentialNo}`}
                                      data-tooltip-content={`Due for ${daysOverdue} day${daysOverdue !== 1 ? "s" : ""}`}
                                    />
                                    <Tooltip
                                      id={`tooltip-${lead.SalesOpportunities.SequentialNo}`}
                                      place="top"
                                    />
                                  </>
                                );
                              }
                              return null;
                            })()}

                            {/* Show Star Icon if OpportunityName contains 'new' */}
                            {lead.SalesOpportunities.OpportunityName?.toLowerCase().includes(
                              "new"
                            ) && <FaStar className="star-icon" />}

                            {/* Show Hourglass Icon if OpportunityName contains 'old' */}
                            {lead.SalesOpportunities.OpportunityName?.toLowerCase().includes(
                              "old"
                            ) && <FaHourglassHalf className="hourglass-icon" />}

                            <button
                              className="toggle-follow-up-button"
                              onClick={() =>
                                toggleFollowUp(
                                  lead.SalesOpportunities.SequentialNo
                                )
                              }
                            >
                              {expandedRows.includes(
                                lead.SalesOpportunities.SequentialNo
                              ) ? (
                                <span>&#9660;</span>
                              ) : (
                                <span>&#9654;</span>
                              )}
                            </button>
                          </div>
                        </td>
                        <td>{lead.SalesOpportunities.StartDate}</td>

                        <td
                          style={{ textAlign: "center", padding: "8px 12px" }}
                        >
                          {(() => {
                            const closingDateStr =
                              lead.SalesOpportunities.SalesOpportunitiesLines?.[
                                lead.SalesOpportunities.SalesOpportunitiesLines
                                  .length - 1
                              ]?.ClosingDate;

                            if (!closingDateStr)
                              return (
                                <span
                                  style={{
                                    color: "#6b7280",
                                    fontStyle: "italic",
                                    fontSize: "0.875rem",
                                  }}
                                >
                                  No Follow-up Date
                                </span>
                              );

                            const closingDate = new Date(closingDateStr);
                            const today = new Date();

                            // Reset time to midnight for accurate day comparison
                            today.setHours(0, 0, 0, 0);
                            closingDate.setHours(0, 0, 0, 0);

                            const timeDiff =
                              closingDate.getTime() - today.getTime();
                            const daysDiff = Math.floor(
                              timeDiff / (1000 * 3600 * 24)
                            );

                            const baseStyle = {
                              padding: "4px 8px",
                              borderRadius: "4px",
                              fontWeight: "600",
                              fontSize: "0.875rem",
                              display: "inline-block",
                              minWidth: "80px",
                            };

                            if (daysDiff < 0) {
                              // Overdue (Past Date)
                              const overdueDays = Math.abs(daysDiff);
                              return (
                                <span
                                  style={{
                                    ...baseStyle,
                                    color: "#dc2626",
                                    backgroundColor: "#fef2f2",
                                    border: "2px solid #fecaca",
                                  }}
                                >
                                  -{overdueDays} day
                                  {overdueDays !== 1 ? "s" : ""}
                                </span>
                              );
                            } else if (daysDiff > 0) {
                              // Still time left (Future Date)
                              return (
                                <span
                                  style={{
                                    ...baseStyle,
                                    color: "#059669",
                                    backgroundColor: "#f0fdf4",
                                    border: "2px solid #bbf7d0",
                                  }}
                                >
                                  +{daysDiff} day{daysDiff !== 1 ? "s" : ""}{" "}
                                </span>
                              );
                            } else {
                              // Due today
                              return (
                                <span
                                  style={{
                                    ...baseStyle,
                                    color: "#d97706",
                                    backgroundColor: "#fffbeb",
                                    border: "2px solid #fed7aa",
                                    fontWeight: "700",
                                  }}
                                >
                                  Due Today
                                </span>
                              );
                            }
                          })()}
                        </td>

                        <td>{lead.salesEmployeeName}</td>
                        <td>
                          {selectedLeads.some(
                            (selectedLead) =>
                              selectedLead.SalesOpportunities.SequentialNo ===
                              lead.SalesOpportunities.SequentialNo
                          ) ? (
                            <input
                              type="date"
                              value={
                                predictedClosingDates[
                                  lead.SalesOpportunities.SequentialNo
                                ] ||
                                lead.SalesOpportunities.PredictedClosingDate.split(
                                  "T"
                                )[0]
                              }
                              min={
                                new Date(Date.now() + 86400000)
                                  .toISOString()
                                  .split("T")[0]
                              }
                              onChange={(e) =>
                                handleDateChange(
                                  lead.SalesOpportunities.SequentialNo,
                                  e.target.value
                                )
                              }
                            />
                          ) : (
                            lead.SalesOpportunities.PredictedClosingDate
                          )}
                        </td>
                        <td>{lead.SalesOpportunities.InterestLevel}</td>
                        <td>{lead.SalesOpportunities.Source}</td>
                        <td>{lead.BusinessPartners.CardName}</td>
                        <td>{lead.BusinessPartners.Cellular}</td>
                        <td>{lead.BusinessPartners.City}</td>
                        <td>
                          {
                            stateCodeMap[lead.BusinessPartners.BillToState]
                              ?.name
                          }
                        </td>
                        <td>{lead.SalesOpportunities.Remarks}</td>
                        <td>
                          <td>
                            {selectedLeads.some(
                              (selectedLead) =>
                                selectedLead.SalesOpportunities.SequentialNo ===
                                lead.SalesOpportunities.SequentialNo
                            ) ? (
                              <input
                                type="number"
                                value={
                                  editedMaxLocalTotals[
                                    lead.SalesOpportunities.SequentialNo
                                  ]
                                }
                                onChange={(e) =>
                                  handleMaxLocalTotalChange(
                                    lead.SalesOpportunities.SequentialNo,
                                    e.target.value
                                  )
                                }
                                style={{
                                  width: "100px",
                                  padding: "5px",
                                  fontSize: "14px",
                                  border: "1px solid #ccc",
                                  borderRadius: "4px",
                                  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                                }}
                              />
                            ) : (
                              formatCurrency(
                                lead.SalesOpportunities.MaxLocalTotal
                              )
                            )}
                          </td>
                        </td>
                        <td>
                          {lead.SalesOpportunities.Status === "O"
                            ? "Open"
                            : "Unknown"}
                        </td>
                        <td>
                          <div className="action-icons2">
                            <div
                              className="action-icon2"
                              title="View"
                              style={{ cursor: "pointer" }}
                            >
                              <button
                                onClick={() => handleViewClick(lead)}
                                className="action-button"
                              >
                                View
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                      {expandedRows.includes(
                        lead.SalesOpportunities.SequentialNo
                      ) &&
                        salesOpportunity &&
                        salesOpportunity.SalesOpportunitiesLines && (
                          <tr>
                            <td colSpan="15">
                              <table className="sales-opportunity-lines">
                                <thead>
                                  <tr>
                                    <th>Line No</th>
                                    <th>Start Date</th>
                                    <th>Follow-Up Date</th>
                                    <th>Value</th>
                                    <th>Stage Key</th>
                                    <th>Status</th>
                                    <th>Remarks</th>
                                    <th>Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {loadingSalesOpportunities ? (
                                    <tr>
                                      <td
                                        colSpan="8"
                                        style={{ textAlign: "center" }}
                                      >
                                        <div
                                          style={{
                                            marginLeft: "48%",
                                            minHeight: "90px",
                                            marginTop: "30px",
                                          }}
                                        >
                                          <Loader />
                                        </div>
                                      </td>
                                    </tr>
                                  ) : (
                                    salesOpportunity.SalesOpportunitiesLines.map(
                                      (line, index) => (
                                        <tr key={line.LineNum || index}>
                                          <td>{line.LineNum}</td>
                                          <td>
                                            {line.StartDate.split("T")[0]}
                                          </td>
                                          <td>
                                            {index ===
                                            salesOpportunity
                                              .SalesOpportunitiesLines.length -
                                              1 ? (
                                              <input
                                                type="date"
                                                value={newFollowUpDate}
                                                onChange={
                                                  handleFollowUpDateChange
                                                }
                                                min={
                                                  new Date()
                                                    .toISOString()
                                                    .split("T")[0]
                                                }
                                              />
                                            ) : line.ClosingDate ? (
                                              line.ClosingDate.split("T")[0]
                                            ) : (
                                              "-"
                                            )}
                                          </td>
                                          <td>{line.MaxLocalTotal}</td>
                                          <td>
                                            {index ===
                                            salesOpportunity
                                              .SalesOpportunitiesLines.length -
                                              1 ? (
                                              <select
                                                value={newFollowUpAction || ""}
                                                onChange={(e) =>
                                                  handleFollowUpActionChange(e)
                                                }
                                              >
                                                {stageKeys &&
                                                stageKeys.length > 0 ? (
                                                  stageKeys.map((stage) => (
                                                    <option
                                                      key={stage.SequenceNo}
                                                      value={stage.SequenceNo}
                                                      disabled={[
                                                        1, 2, 3, 4, 15,
                                                      ].includes(
                                                        stage.SequenceNo
                                                      )}
                                                    >
                                                      {stage.Name}
                                                    </option>
                                                  ))
                                                ) : (
                                                  <option disabled>
                                                    Loading stages...
                                                  </option>
                                                )}
                                              </select>
                                            ) : line.StageKey ? (
                                              <span>
                                                {stageKeys.find(
                                                  (stage) =>
                                                    stage.SequenceNo ===
                                                    line.StageKey
                                                )?.Name || "Stage Closed"}
                                              </span>
                                            ) : (
                                              "Stage Closed"
                                            )}
                                          </td>

                                          <td>
                                            {line.Status
                                              ? line.Status.replace("so_", "")
                                              : "-"}
                                          </td>
                                          <td>
                                            {index ===
                                            salesOpportunity
                                              .SalesOpportunitiesLines.length -
                                              1 ? (
                                              <textarea
                                                onChange={(e) =>
                                                  handleRemarksChange(
                                                    e.target.value,
                                                    index
                                                  )
                                                }
                                                value={remarks[index]}
                                                rows="4"
                                                cols="10"
                                              />
                                            ) : remarks[index] === "" ? (
                                              "No Remarks"
                                            ) : (
                                              remarks[index]
                                            )}
                                          </td>
                                          <td>
                                            {index ===
                                            salesOpportunity
                                              .SalesOpportunitiesLines.length -
                                              1 ? (
                                              <button
                                                onClick={() => {
                                                  const lastRemark =
                                                    remarks[remarks.length - 1];
                                                  if (lastRemark) {
                                                    patchFollowUp(
                                                      line,
                                                      lastRemark,
                                                      lead.SalesOpportunities
                                                        .SequentialNo,
                                                      lead.SalesOpportunities
                                                        .DataOwnershipfield
                                                    );
                                                  } else {
                                                    toast.error(
                                                      "Please fill in the remarks before submitting."
                                                    );
                                                  }
                                                }}
                                                className={`action-button ${
                                                  new Date(line.ClosingDate) >
                                                    new Date() ||
                                                  (role !== "sale_head" &&
                                                    role !== "telecaller" &&
                                                    storedEmpCode !==
                                                      Number(
                                                        lead.SalesOpportunities
                                                          .SalesPerson
                                                      ))
                                                    ? "disabled-button"
                                                    : ""
                                                }`}
                                                disabled={
                                                  new Date(line.ClosingDate) >
                                                    new Date() ||
                                                  (role !== "sale_head" &&
                                                    role !== "telecaller" &&
                                                    storedEmpCode !==
                                                      Number(
                                                        lead.SalesOpportunities
                                                          .SalesPerson
                                                      ))
                                                }
                                              >
                                                Update Follow-Up
                                              </button>
                                            ) : (
                                              "Stage Closed"
                                            )}
                                          </td>
                                        </tr>
                                      )
                                    )
                                  )}
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
            {renderPagination()}
          </div>
          {isLossDialogOpen && (
            <div className="dialog-overlay">
              <div className="dialog">
                <span className="close-lead-button" onClick={closeDialog}>
                  &times;
                </span>
                <div className="dialog-header">
                  <h2>Update Lead Details</h2>
                </div>
                <label>
                  Remarks:
                  <textarea
                    value={lossRemarks}
                    onChange={(e) => setLossRemarks(e.target.value)}
                    rows="4"
                    cols="50"
                  />
                </label>
                <div>
                  <label>
                    Lost Type:
                    <div>
                      <select
                        value={lossType}
                        onChange={(e) => setLossType(e.target.value)}
                      >
                        <option value="">Choose One</option>
                        <option value="Reason 1">Lost</option>
                        <option value="Reason 2">Confident</option>
                        <option value="Reason 3">Unicorn</option>
                        <option value="Reason 4">Bestodent</option>
                        <option value="Reason 5">Suzident</option>
                        <option value="Reason 6">Local Chair</option>
                        {/* Add more options as needed */}
                      </select>
                    </div>
                  </label>
                </div>
                <button className="dialogue-button" onClick={handleLossSubmit}>
                  Submit
                </button>
                <button className="dialogue-button" onClick={closeDialog}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {isWonDialogOpen && (
            <div className="dialog-overlay">
              <div className="dialog">
                <div>
                  <span className="close-lead-button" onClick={closeDialog}>
                    &times;
                  </span>

                  <h2>Update Lead Details</h2>

                  <label>
                    Document Type:
                    <select
                      value={lossType}
                      onChange={(e) => setWonType(e.target.value)}
                    >
                      <option value="">Choose One</option>
                      <option value="Reason 1">Sales Quotation</option>
                      <option value="Reason 2">Sales Order</option>

                      {/* Add more options as needed */}
                    </select>
                  </label>
                </div>
                <label>
                  Remarks:
                  <textarea placeholder="" rows="4" cols="50" />
                </label>
                <button className="dialogue-button" onClick={handleLossSubmit}>
                  Submit
                </button>
                <button className="dialogue-button" onClick={closeDialog}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
        {showRewardCardOpenLead && (
          <RewardCard
            points={earnedPointsOpenLead}
            onClose={() => setShowRewardCardOpenLead(false)}
          />
        )}
      </div>
    </>
  );
};

export default OpenLeads;
