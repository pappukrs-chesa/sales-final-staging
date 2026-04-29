import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../Sidebar/Sidebar";
import NotificationButton from "../../../Notification/NotificationButton";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import axios from "axios";
import toast from "react-hot-toast";
import "./ViewPage.css";
import { Modal } from "antd";
import { usePoints } from "../../../ContextAPI/PointsContext";
import RewardCard from "../../Reward/RewardCard";
import { BASE_URL } from '../../../config/apiConfig';

const ViewPage = () => {
  const { SequentialNo } = useParams();
  const navigate = useNavigate();
  const { isSidebarOpen } = useSidebar();
  const location = useLocation();
  const lead = location.state.lead;
  const [salesOpportunity, setSalesOpportunity] = useState(null);
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpAction, setFollowUpAction] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isLossDialogOpen, setIsLossDialogOpen] = useState(false);
  const [isWonDialogOpen, setIsWonDialogOpen] = useState(false);
  const [lossRemarks, setLossRemarks] = useState("");
  const [lossType, setLossType] = useState("");
  const [salesOrderNumber, setSalesOrderNumber] = useState("");
  const [docEntry, setDocEntry] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [customer, setCustomer] = useState("");
  const [dealer, setDealer] = useState("");
  const [interestProducts, setInterestProducts] = useState([]);
  const [productIsLoading, setProductIsLoading] = useState(true);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(true);
  const [isEnquiryModalVisible, setIsEnquiryModalVisible] = useState(false);
  const [stageKeys, setStageKeys] = useState([]);
  const { addPointsToTable } = usePoints();
  const [showRewardCardViewLead, setShowRewardCardViewLead] = useState(false);
  const [earnedPointsViewLead, setEarnedPointsViewLead] = useState(0);

  const storedUser = JSON.parse(sessionStorage.getItem("user"));
  const storedEmpCode = Number(storedUser?.employeeCode);

  const interestMapping = {
    "-1": "Cold",
    1: "Warm",
    2: "Hot",
    3: "Very Hot",
    4: "Very HOT",
    5: "Enquiry",
  };

  const statusMapping = {
    O: "Open",
  };

  const sourceMapping = {
    1: "Phone",
    2: "Direct",
    3: "Social Media",
    4: "Employee Lead",
    5: "Organic Lead",
    6: "House Of Alt",
    7: "Service Team Lead",
    8: "CRM Lead",
    9: "Expo",
    10: "May 24 Forecast",
    12: "Dealer Lead",
  };

  useEffect(() => {
    const FetchStageKey = async () => {
      const storedStageKeys = sessionStorage.getItem("stageKeys");

      if (storedStageKeys) {
        // If stage keys exist in sessionStorage, use them directly
        setStageKeys(JSON.parse(storedStageKeys));
        // console.log("Stage Key Definitions from sessionStorage:", JSON.parse(storedStageKeys));
      } else {
        // If no stage keys in sessionStorage, fetch from API
        try {
          const response = await fetch(
            `${BASE_URL}/getStageKey`
          );
          if (!response.ok) {
            throw new Error("Failed to fetch stage key definitions");
          }
          const data = await response.json();
          const stageKeys = data.stageKeys.value;
          setStageKeys(stageKeys);
          // Store the fetched stage keys in sessionStorage
          sessionStorage.setItem("stageKeys", JSON.stringify(stageKeys));
          // console.log("Stage Key Definitions fetched from API:", stageKeys);
        } catch (error) {
          console.error("Error fetching stage key definitions:", error);
        }
      }
    };

    FetchStageKey();
  }, []);

  useEffect(() => {
    setProductIsLoading(true);
    setIsFollowUpLoading(true);
    const fetchSalesOpportunity = async () => {
      try {
        // Fetch the sales opportunity details
        const salesResponse = await fetch(
          `${BASE_URL}/sales_opportunity/${SequentialNo}`
        );
        if (!salesResponse.ok) {
          throw new Error("Failed to fetch sales opportunity details");
        }
        const salesData = await salesResponse.json();
        setSalesOpportunity(salesData);
        // console.log("salesOpportunity", salesData);
        setIsFollowUpLoading(false);
        // Fetch the product list
        const productResponse = await fetch(
          `${BASE_URL}/crmpro`
        );
        if (!productResponse.ok) {
          throw new Error("Failed to fetch product list");
        }
        const productList = await productResponse.json();
        // console.log("productList", productList)
        // Map InterestId to product name (pname)
        const interestProducts = salesData.SalesOpportunitiesInterests.map(
          (interest) => {
            const matchingProduct = productList.find(
              (product) => product.id === interest.InterestId
            );
            return matchingProduct ? matchingProduct.pname : "Unknown Product";
          }
        );

        // Set the product names or matched interests in your state
        setInterestProducts(interestProducts);
        // console.log("Mapped Interest Products", interestProducts);

        if (salesData.SalesOpportunitiesLines.length > 0) {
          const initialRemarks = salesData.SalesOpportunitiesLines.map(
            (line) => line.Remarks || ""
          );
          setRemarks(initialRemarks);
          const lastEntry =
            salesData.SalesOpportunitiesLines[
              salesData.SalesOpportunitiesLines.length - 1
            ];

          setFollowUpDate(
            lastEntry.ClosingDate ? lastEntry.ClosingDate.split("T")[0] : ""
          );
          setStartDate(
            lastEntry.ClosingDate ? lastEntry.ClosingDate.split("T")[0] : ""
          );
          setFollowUpAction(lastEntry.StageKey);
        }

        setProductIsLoading(false); // Set loading to false only after both APIs are fetched
      } catch (error) {
        setProductIsLoading(false); // Stop loading even if an error occurs
      }
    };

    fetchSalesOpportunity();
  }, [SequentialNo]);

  const getLastIndex = () => {
    // Get the last index of the SalesOpportunitiesLines array
    return salesOpportunity?.SalesOpportunitiesLines.length;
  };

  const handleFollowUpDateChange = (e) => {
    setFollowUpDate(e.target.value);
  };

  const handleFollowUpActionChange = (e) => {
    const selectedValue = Number(e.target.value);
    // console.log("selectedValue", selectedValue);
    if (
      salesOpportunity.SalesOpportunitiesLines.some(
        (line) => line.StageKey === selectedValue
      )
    ) {
      toast.error("Selected stage already exists");
      return;
    }
    setFollowUpAction(selectedValue);
  };

  const handleRemarksChange = (value, lineIndex) => {
    const newRemarks = [...remarks];
    newRemarks[lineIndex] = value;
    setRemarks(newRemarks);
  };

  const patchFollowUp = async (lineNumber, remarks, SequentialNo) => {
    // console.log("action",followUpAction);
    // return
    const lastLineIndex = getLastIndex();
    const lastLine =
      salesOpportunity.SalesOpportunitiesLines[
        salesOpportunity.SalesOpportunitiesLines.length - 1
      ];
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(followUpDate);
    if (!isValidDate) {
      throw new Error("Invalid date format. Expected format is YYYY-MM-DD.");
    }

    // Convert the date string to ISO format
    const isoDate = new Date(followUpDate).toISOString();
    // Return the date part of the ISO string
    const newDate = isoDate.split("T")[0] + "T00:00:00Z";

    const selectedCloseDate = new Date(followUpDate);
    const today = new Date();
    if (selectedCloseDate < today) {
      toast.error("The follow-up date must be today or a future date.");
      return;
    }
    if (!followUpAction) {
      toast.error("Please select a valid stage before submitting.");
      return;
    }
    if (!lineNumber.StageKey) {
      toast.error("Please select a valid stage before submitting.");
      return;
    }

    // Ensure both newFollowUpAction and line.StageKey are the same type
    const newFollowUpActionNumber = Number(followUpAction);

    if (
      salesOpportunity.SalesOpportunitiesLines.some(
        (line) => line.StageKey === newFollowUpActionNumber
      )
    ) {
      toast.error("Selected stage already exists");
      return;
    }
    const previousActions = salesOpportunity.SalesOpportunitiesLines.map(
      (line) => line.StageKey
    );
    if (previousActions.includes(newFollowUpActionNumber)) {
      toast.error("This follow-up stage has already been added.");
      return;
    }

    const arr = [
      {
        sequenceId: SequentialNo,
        LineNumber: lastLineIndex,
        startDate: lastLine.ClosingDate,
        closeDate: newDate,
        stageKey: followUpAction,
        totalPrice: lineNumber.MaxLocalTotal,
        remarks: remarks,
      },
    ];
    // console.log("data", arr);

    // Show loading toast
    const loadingToastId = toast.loading("Updating follow-up details...");
    const points = 25;
    const activityType = 4;
    // return;
    try {
      const response = await axios.patch(
        `${BASE_URL}/patch_followup`,
        arr
      );
      sessionStorage.removeItem("leadsWithDetails");
      if (response.status === 200) {
        toast.success("Follow-up details updated successfully", {
          id: loadingToastId,
        });
        setRemarks("");
        const pointsAdded = await addPointsToTable(points, activityType);
        if (pointsAdded) {
          setEarnedPointsViewLead(points);
          setShowRewardCardViewLead(true);
        } else {
          setEarnedPointsViewLead(points);
          setShowRewardCardViewLead(false);
        }

        setTimeout(() => {
          window.location.reload();
        }, 3000);
        // navigate(`/lead/${SequentialNo}`);
      } else {
        throw new Error("Failed to update follow-up details");
      }
    } catch (error) {
      toast.error(`Error updating follow-up details: ${error.message}`, {
        id: loadingToastId,
      });
    }
  };

  const handleLossClick = (lead) => {
    setLossRemarks(lead.Remarks || ""); // Set the default value of the textarea
    setIsLossDialogOpen(true);
  };

  const handleLossSubmit = async () => {
    // Display loading toast
    const loadingToast = toast.loading("Submitting...");
    if (!lossRemarks.trim()) {
      toast.error("Remarks are required.");
      return;
    }
    const points = 25;
    const activityType = 4;
    try {
      const payload = {
        sapid: SequentialNo,
        lossType: parseInt(lossType),
        remarks: lossRemarks,
      };

      // Send the PATCH request to the API
      const response = await axios.patch(
        `${BASE_URL}/patchloss`,
        payload
      );

      toast.success("Loss details submitted successfully!", {
        id: loadingToast,
      });
      const pointsAdded = await addPointsToTable(points, activityType);
      if (pointsAdded) {
        setEarnedPointsViewLead(points);
        setShowRewardCardViewLead(true);
      } else {
        setEarnedPointsViewLead(points);
        setShowRewardCardViewLead(false);
      }

      setTimeout(() => {
        window.location.reload();
      }, 3000);
      // console.log("Loss details submitted:", response.data);
      closeDialog();
      sessionStorage.removeItem("leadsWithDetails");
      sessionStorage.removeItem("leadsData");
      navigate("/open-leads", { replace: true });
    } catch (error) {
      toast.error("Error submitting loss details. Please try again.", {
        id: loadingToast,
      });

      console.error("Error submitting loss details:", error);
    }
  };

  const checkDocumentNumber = () => {
    const lastLine =
      salesOpportunity.SalesOpportunitiesLines[
        salesOpportunity.SalesOpportunitiesLines.length - 1
      ];
    return lastLine.DocumentNumber === null;
  };

  const handleWonClick = () => {
    if (checkDocumentNumber()) {
      setIsWonDialogOpen(true);
    } else {
      alert("Sales order already exists for this lead.");
    }
  };

  const handleFetch = async () => {
    setIsFetching(true);
    // Show a loading toast when fetching starts
    const loadingToast = toast.loading("Fetching data...");

    try {
      const response = await axios.get(
        `${BASE_URL}/DocEntry?id=${salesOrderNumber}`
      );

      // Assuming response.data.value is the array of sales orders
      const salesOrders = response.data.value;

      // Check if there are any sales orders in the response
      if (salesOrders.length > 0) {
        const firstOrder = salesOrders[0]; // Get the first order
        const { DocEntry, CardName, ShipToCode } = firstOrder; // Extract DocEntry
        if (firstOrder.DocumentStatus === "bost_Open") {
          setDocEntry(DocEntry); // Update state with the fetched data
          setCustomer(ShipToCode);
          setDealer(CardName);
        } else {
          toast.error("This order is closed");
          setDocEntry(null); // Update state with the fetched data
          setCustomer(null);
          return;
        }

        // Log the fetched data and DocEntry
        toast.success("Order fetched successfully");
        // console.log("Fetched data:", firstOrder);
        // console.log("salesOrders", firstOrder.DocumentStatus);
      } else {
        console.log("No sales orders found for the given Sales Order Number.");
        toast.error("No sales orders found for the given Sales Order Number.");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Error fetching data.");
    } finally {
      // Close the loading toast
      toast.remove(loadingToast);
      setIsFetching(false);
    }
  };

  const handleWonSubmit = async () => {
    const loadingToast = toast.loading("Submitting...");
    if (!salesOpportunity) {
      console.error("No sales opportunity data available");
      return;
    }

    const salesEmpCode =
      salesOpportunity.SalesOpportunitiesLines[0].DataOwnershipfield;

    // const dataToSend = {
    //   sapid: SequentialNo,
    //   start: startDate,
    //   close: followUpDate,
    //   docentry: docEntry,
    //   price: salesOpportunity.SalesOpportunitiesLines[0].MaxLocalTotal,
    //   ownerid: salesEmpCode,
    // };
    const points = 25;
    const activityType = 4;
    try {
      const response = await axios.patch(
        `${BASE_URL}/patchwon`,
        {
          sapid: SequentialNo,
          start: startDate,
          close: followUpDate,
          docentry: docEntry,
          price: salesOpportunity.SalesOpportunitiesLines[0].MaxLocalTotal,
          ownerid: salesEmpCode,
        }
      );
      toast.success("Lead Patched successfully");
      const pointsAdded = await addPointsToTable(points, activityType);
      if (pointsAdded) {
        setEarnedPointsViewLead(points);
        setShowRewardCardViewLead(true);
      } else {
        setEarnedPointsViewLead(points);
        setShowRewardCardViewLead(false);
      }

      setTimeout(() => {
        window.location.reload();
        navigate("/open-leads", { replace: true });
      }, 3000);
      // console.log("Patch successful:", response.data);
      sessionStorage.removeItem("leadsWithDetails");
      sessionStorage.removeItem("leadsData");
      navigate("/open-leads", { replace: true });
    } catch (error) {
      toast.error("Error Patching Lead");
      console.error(
        "Error updating opportunity:",
        error.response ? error.response.data : error.message
      );
    } finally {
      toast.remove(loadingToast);
    }
  };

  const closeDialog = () => {
    setIsLossDialogOpen(false);
    setIsWonDialogOpen(false);
    setDocEntry("");
    setSalesOrderNumber("");
  };
  const handleGoBack = () => {
    navigate("/open-leads");
  };

  const handleEnquiryClick = () => {
    setIsEnquiryModalVisible(true);
  };

  const handlePostEnquiry = async () => {
    const loadingToast = toast.loading("Posting lead as enquiry...");

    const points = 25;
    const activityType = 4;

    try {
      setIsEnquiryModalVisible(false);
      const response = await axios.patch(
        `${BASE_URL}/patch_interest_level`,
        {
          sequenceId: SequentialNo,
          InterestLevel: 5,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        toast.success("Lead successfully posted as an enquiry!", {
          id: loadingToast,
        });
        const pointsAdded = await addPointsToTable(points, activityType);
        if (pointsAdded) {
          setEarnedPointsViewLead(points);
          setShowRewardCardViewLead(true);
          sessionStorage.removeItem("leadsWithDetails");
          sessionStorage.removeItem("leadsData");
          setTimeout(() => {
            window.location.reload();
          }, 3000);
          navigate("/open-leads", { replace: true });
        } else {
          setEarnedPointsViewLead(points);
          setShowRewardCardViewLead(false);
        }
      } else {
        toast.error("Failed to post lead as an enquiry.", {
          id: loadingToast,
        });
      }
    } catch (error) {
      console.error("Error posting lead:", error);
      toast.error("An error occurred while posting the lead.", {
        id: loadingToast,
      });
    }
  };

  if (salesOpportunity) {
    console.log(
      "salesOpportunity.SalesOpportunitiesLines.length",
      salesOpportunity.SalesOpportunitiesLines.length
    );
  }

  const role = sessionStorage.getItem("role");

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
          <div className="view-page">
            <div className="top-buttons">
              <button onClick={handleGoBack} className="action-button">
                Go Back
              </button>

              <button
                onClick={() => handleLossClick(lead)}
                className="action-button"
              >
                Loss
              </button>

              <button
                onClick={() => handleWonClick(lead)}
                className="action-button"
              >
                Won
              </button>
              <button
                onClick={() => handleEnquiryClick(lead)}
                className="action-button"
              >
                Enquiry
              </button>
              <Modal
                title="Enquiry Modal" // Updated modal name
                visible={isEnquiryModalVisible}
                onOk={handlePostEnquiry}
                onCancel={() => setIsEnquiryModalVisible(false)}
                okText="Yes"
                cancelText="No"
              >
                <p>Are you sure you want to post this lead as an enquiry?</p>
              </Modal>
            </div>
            <h2>
              Lead Entry ({lead.SalesOpportunities.SequentialNo}) Create Date: (
              {lead.SalesOpportunities.StartDate})
            </h2>
            <div className="lead-details">
              <table className="lead-details">
                <thead>
                  <tr>
                    <th>Sequence No</th>
                    <th>Customer Name</th>
                    <th>Phone</th>
                    <th>Start Date</th>
                    <th>Predicted Closing Date</th>
                    <th>Lead Value</th>
                    <th>Source</th>
                    <th>Sales Emp Name</th>
                    <th>Interest Level</th>
                    <th>Lead Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{lead.SalesOpportunities.SequentialNo}</td>
                    <td>{lead.BusinessPartners.CardName}</td>
                    <td>{lead.BusinessPartners.Cellular}</td>
                    <td>{lead.SalesOpportunities.StartDate}</td>
                    <td>{lead.SalesOpportunities.PredictedClosingDate}</td>
                    <td>{lead.SalesOpportunities.MaxLocalTotal}</td>
                    <td>
                      {sourceMapping[lead.SalesOpportunities.Source] ||
                        lead.SalesOpportunities.Source}
                    </td>
                    <td>{lead.salesEmployeeName}</td>
                    <td>
                      {interestMapping[lead.SalesOpportunities.InterestLevel] ||
                        lead.SalesOpportunities.InterestLevel}
                    </td>
                    <td>
                      {statusMapping[lead.SalesOpportunities.Status] ||
                        lead.SalesOpportunities.Status}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="products-display">
              <table>
                <thead>
                  <tr>
                    {interestProducts.length > 0 ? (
                      interestProducts.map((_, index) => (
                        <th key={index}>{`Product ${index + 1}`}</th>
                      ))
                    ) : (
                      <th>No Products Available</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {productIsLoading ? (
                    <tr>
                      <div
                        className="loader21"
                        style={{ position: "relative", left: "40%" }}
                      ></div>
                    </tr>
                  ) : interestProducts.length > 0 ? (
                    <tr>
                      {interestProducts.map((product, index) => (
                        <td key={index}>{product}</td>
                      ))}
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={1}>No products available</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="follow-up-section">
              {salesOpportunity && (
                <>
                  <h3>Update Follow-Up </h3>
                  <table className="sales-opportunity-lines">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Start Date</th>
                        <th>Follow-Up Date</th>
                        <th>Value</th>
                        <th>Action</th>
                        <th>Status</th>
                        <th>Remarks</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isFollowUpLoading ? (
                        <tr>
                          <tbody>
                            <br />
                            <div
                              className="loader21"
                              style={{ position: "relative", left: "700%" }}
                            ></div>
                            <br />
                            {/* <div className='load'>Loading...</div><br /> <br /><br /> */}
                          </tbody>
                        </tr>
                      ) : (
                        salesOpportunity.SalesOpportunitiesLines.map(
                          (line, index) => (
                            <tr key={index}>
                              <td>{line.LineNum}</td>
                              <td>{line.StartDate.split("T")[0]}</td>
                              <td>
                                {index ===
                                salesOpportunity.SalesOpportunitiesLines
                                  .length -
                                  1 ? (
                                  <input
                                    type="date"
                                    value={followUpDate}
                                    onChange={handleFollowUpDateChange}
                                    min={
                                      new Date(
                                        new Date().setDate(
                                          new Date().getDate() + 1
                                        )
                                      )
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
                                salesOpportunity.SalesOpportunitiesLines
                                  .length -
                                  1 ? (
                                  <select
                                    value={followUpAction || ""}
                                    onChange={(e) =>
                                      handleFollowUpActionChange(e)
                                    }
                                  >
                                    {stageKeys.map((stage) => (
                                      <option
                                        key={stage.Stageno}
                                        value={stage.Stageno}
                                        disabled={[1, 2, 3, 4, 15].includes(
                                          stage.Stageno
                                        )} // Disable excluded Stagenos
                                      >
                                        {stage.Name}
                                      </option>
                                    ))}
                                  </select>
                                ) : line.StageKey ? (
                                  <span>
                                    {
                                      // Always display the stage name for previous stages, even if it is in the excluded keys
                                      stageKeys.find(
                                        (stage) =>
                                          stage.Stageno === line.StageKey
                                      )?.Name || "Stage Closed"
                                    }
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

                              {index ===
                              salesOpportunity.SalesOpportunitiesLines.length -
                                1 ? (
                                <td>
                                  <textarea
                                    onChange={(e) =>
                                      handleRemarksChange(e.target.value, index)
                                    }
                                    value={remarks[index]}
                                    rows="4"
                                    cols="10"
                                    required
                                  />
                                </td>
                              ) : (
                                <td>
                                  {remarks[index] === ""
                                    ? "No Remarks"
                                    : remarks[index]}
                                </td>
                              )}
                              <td>
                                {index ===
                                salesOpportunity.SalesOpportunitiesLines
                                  .length -
                                  1 ? (
                                  <button
                                    onClick={() => {
                                      const lastRemark =
                                        remarks[remarks.length - 1];
                                      if (lastRemark) {
                                        patchFollowUp(
                                          line,
                                          lastRemark,
                                          lead.SalesOpportunities.SequentialNo,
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
                                      new Date(line.ClosingDate) > new Date() ||
                                      (role !== "sale_head" &&
                                        role !== "telecaller" &&
                                        storedEmpCode !==
                                          Number(
                                            lead.SalesOpportunities.SalesPerson
                                          ))
                                        ? "disabled-button"
                                        : ""
                                    }`}
                                    disabled={
                                      new Date(line.ClosingDate) > new Date() ||
                                      (role !== "sale_head" &&
                                        role !== "telecaller" &&
                                        storedEmpCode !==
                                          Number(
                                            lead.SalesOpportunities.SalesPerson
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
                </>
              )}
            </div>
          </div>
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
                  required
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
                      <option value="3">Confident</option>
                      <option value="4">Unicorn</option>
                      <option value="5">Bestodent</option>
                      <option value="6">Suzident</option>
                      <option value="7">Local Chair</option>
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
                {/* <label>
                  Document Type:
                  <select
                    value={lossType}
                    onChange={(e) => setWonType(e.target.value)}
                  >
                    <option value="">Choose One</option>
                    <option value="Reason 2">Sales Order</option>
                  </select>
                </label> */}
                <div className="sales-data-won">
                  <label>
                    Sales Order Number:
                    <input
                      type="text"
                      placeholder=""
                      size="25"
                      value={salesOrderNumber}
                      onChange={(e) => setSalesOrderNumber(e.target.value)}
                    />
                  </label>
                  <button
                    className="dialogue-fetch-button"
                    onClick={handleFetch}
                  >
                    Fetch
                  </button>
                </div>
                {docEntry && (
                  <div>
                    <p>Customer Name : {customer}</p>
                    <p>Dealer Name : {dealer}</p>
                  </div>
                )}
                <label>
                  Remarks:
                  <textarea placeholder="" rows="4" cols="50" />
                </label>
                {!isFetching && docEntry && (
                  <button className="dialogue-button" onClick={handleWonSubmit}>
                    Submit
                  </button>
                )}
                <button className="dialogue-button" onClick={closeDialog}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
        {showRewardCardViewLead && (
          <RewardCard
            points={earnedPointsViewLead}
            onClose={() => setShowRewardCardViewLead(false)}
          />
        )}
      </div>
    </>
  );
};

export default ViewPage;
