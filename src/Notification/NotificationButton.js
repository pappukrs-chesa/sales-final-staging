import React, { useState, useEffect } from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import { Tooltip, CircularProgress, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faClose,
  faShoppingCart,
  faLightbulb,
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import DemoModal from "../components/Pages/DemoModal/DemoModal";
import { useSidebar } from "../ContextAPI/SidebarContext";
import { useCart } from "../ContextAPI/CartContext";
import "./Notification.css";
import Ccoin from "../components/Assets/c-letter-coin-color-icon-600nw-1303381348-removebg-preview.png";
import AnimatedRibbon from "./AnimatedRibbon";
import SlotMachine from "../components/Animations/SlotMachine";
import { DateTime } from "luxon";
import { BASE_URL } from '../config/apiConfig';

const NotificationButton = () => {
  const { isSidebarOpen } = useSidebar();
  const [showModal, setShowModal] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const { cart } = useCart();
  const [dueToday, setDueToday] = useState([]);
  const [readNotifications, setReadNotifications] = useState(new Set());
  const [isDemoModalVisible, setIsDemoModalVisible] = useState(false);
  const [pointsData, setPointsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const isMobile = window.innerWidth <= 760;

  useEffect(() => {
    const fetchCartCount = async () => {
      try {
        const response = await axios.get(
          `${BASE_URL}/cart`
        );
        setCartCount(response.data.cartCount);
      } catch (error) {
        console.error("Error fetching cart count:", error);
      }
    };

    fetchCartCount();
  }, []);

  useEffect(() => {
    if (cart) {
      setCartCount(cart.length);
    }
  }, [cart]);

  useEffect(() => {
    const checkFollowUps = async () => {
      try {
        let leads;
        const storedLeads = sessionStorage.getItem("leadsWithDetails");

        if (storedLeads) {
          leads = JSON.parse(storedLeads);
        } else {
          const response = await fetch(
            `${BASE_URL}/open_leads`
          );
          const data = await response.json();
          leads = data.value;
        }

        const today = DateTime.now().toISODate();
        const storedUser = JSON.parse(sessionStorage.getItem("user"));
        const employeeCode = Number(storedUser?.employeeCode);

        const leadsDueToday = leads.filter((lead) => {
          if (!lead.SalesOpportunities) {
            return false;
          }

          const salesOpportunitiesLines =
            lead.SalesOpportunities.SalesOpportunitiesLines;
          if (
            !Array.isArray(salesOpportunitiesLines) ||
            salesOpportunitiesLines.length === 0
          ) {
            return false;
          }

          const lastClosingDateStr =
            salesOpportunitiesLines[salesOpportunitiesLines.length - 1]
              ?.ClosingDate;
          if (!lastClosingDateStr) {
            return false;
          }

          const lastClosingDate =
            DateTime.fromISO(lastClosingDateStr).toISODate();
          const isDueToday = lastClosingDate === today;
          const isAssignedToEmployee =
            lead.SalesOpportunities.SalesPerson == employeeCode;
          const isInterestValid = lead.SalesOpportunities.InterestLevel !== 5;

          return isDueToday && isAssignedToEmployee && isInterestValid;
        });

        setDueToday(leadsDueToday);
      } catch (error) {
        console.error("Error checking follow-up dates:", error);
      }
    };

    checkFollowUps();
  }, []);

  const fetchPointsData = async () => {
    const employeeId = sessionStorage.getItem("employeeID");
    if (!employeeId) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/get_points_activities?employeeid=${employeeId}`
      );
      const data = await response.json();
      setPointsData(data);
    } catch (error) {
      console.error("Error fetching points data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = () => {
    setShowModal(true);
  };

  const handleNotificationClose = () => {
    setShowModal(false);
  };

  const markAsRead = (index) => {
    setReadNotifications((prev) => new Set(prev).add(index));
  };

  const handleInfoClick = () => {
    setIsDemoModalVisible(true);
  };

  const closeDemoModal = () => {
    setIsDemoModalVisible(false);
  };

  const unreadCount = dueToday.length - readNotifications.size;
  const existingPoints = parseInt(sessionStorage.getItem("points"));

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: "#fff",
        boxShadow: 3,
        transition: "margin 0.3s ease",
        marginTop: "5px",
        borderRadius: "12px",
        padding: "2px 5px",
        marginLeft: isSidebarOpen ? "10px" : "20px",
        marginRight: "20px",
        width: `calc(100% - ${isSidebarOpen ? "20px" : "25px"})`,
        marginBottom: "10px",
        "@media (max-width: 700px)": {
          marginLeft: "5px",
          marginRight: "5px",
          width: "calc(100% - 10px)",
        },
      }}
    >
      <Toolbar>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "top",
            width: "100%",
          }}
        >
          <Tooltip
            title={
              loading ? (
                <CircularProgress size={20} />
              ) : pointsData ? (
                <Box
                  sx={{
                    padding: "16px",
                    minWidth: "320px",
                    background:
                      "linear-gradient(135deg, #ffffff 20%, #f9f9f9 100%)",
                    marginLeft: "-18px",
                    borderRadius: "12px",
                    boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
                  }}
                >
                  <Typography
                    variant="h6"
                    fontWeight="700"
                    textAlign="center"
                    color="primary"
                    sx={{ marginBottom: "12px", letterSpacing: "0.5px" }}
                  >
                    ⭐ Points Overview
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                    }}
                  >
                    {/* Earned Points Section */}
                    <Box>
                      <Typography
                        variant="body2"
                        fontWeight="700"
                        color="primary"
                        mb={1}
                      >
                        🎯 Earned Points
                      </Typography>
                      <Box
                        sx={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "12px",
                        }}
                      >
                        {pointsData.total_points.map((activity) => (
                          <Box
                            key={activity.Activity_Num}
                            sx={{
                              padding: "8px 12px",
                              background:
                                "linear-gradient(135deg, #e3f2fd, #bbdefb)",
                              borderRadius: "8px",
                              boxShadow: "0px 2px 6px rgba(0,0,0,0.12)",
                              transition: "transform 0.2s ease-in-out",
                              "&:hover": {
                                transform: "scale(1.05)",
                                boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
                              },
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="600"
                              color="primary"
                            >
                              {activity.Activity_Name}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                              +{activity.total_points} pts
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>

                    {/* Deducted Points Section */}
                    {pointsData.deducted_points.length > 0 && (
                      <Box>
                        <Typography
                          variant="body2"
                          fontWeight="700"
                          color="error"
                          mb={1}
                        >
                          ⚠️ Deductions
                        </Typography>
                        {pointsData.deducted_points.map((deduction) => (
                          <Box
                            key={deduction.Activity_Num}
                            sx={{
                              padding: "8px 12px",
                              background:
                                "linear-gradient(135deg, #ffcdd2, #ef9a9a)",
                              borderRadius: "8px",
                              boxShadow: "0px 2px 6px rgba(0,0,0,0.12)",
                              transition: "transform 0.2s ease-in-out",
                              "&:hover": {
                                transform: "scale(1.05)",
                                boxShadow: "0px 4px 10px rgba(0,0,0,0.2)",
                              },
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight="600"
                              color="error"
                            >
                              {deduction.Activity_Name}
                            </Typography>
                            <Typography variant="body2" color="error">
                              -{deduction.deducted_points} pts
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              ) : isMobile ? (
                "Tap to load points"
              ) : (
                "Hover to load points"
              )
            }
            arrow
            onOpen={fetchPointsData}
            disableHoverListener={isMobile} // Disables hover on mobile
            disableFocusListener={isMobile}
            enterTouchDelay={0}
            leaveTouchDelay={3000}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                transition: "transform 0.2s ease-in-out",
                "&:hover": { transform: "scale(1.05)" },
              }}
            >
              <img
                src={Ccoin}
                alt="Star Coin"
                style={{
                  width: isMobile ? "50px" : "100px",
                  height: isMobile ? "50px" : "100px",
                  padding: "0px",
                  marginLeft: isMobile ? "-20px" : "0px",
                }}
              />
              {existingPoints !== null && existingPoints !== undefined ? (
                <SlotMachine value={existingPoints} />
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Loading...
                </Typography>
              )}
            </Box>
          </Tooltip>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              "@media (max-width: 740px)": {
                gap: 0.6,
                display: "none",
              },
            }}
          >
            <AnimatedRibbon />
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              "@media (max-width: 740px)": {
                gap: 0,
              },
            }}
          >
            <Link to="/cart-page">
              <button className="cart-button">
                <FontAwesomeIcon icon={faShoppingCart} />
                {cartCount > 0 && (
                  <span className="cart-count">{cartCount}</span>
                )}
              </button>
            </Link>

            <button
              className="lead-notification-button"
              onClick={handleNotificationClick}
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadCount > 0 && (
                <span className="unread-count">{unreadCount}</span>
              )}
            </button>

            <button className="bulb-info" onClick={handleInfoClick}>
              <FontAwesomeIcon icon={faLightbulb} />
            </button>
          </Box>
        </Box>

        {showModal && (
          <div className="notification-modal-overlay">
            <div className="notification-modal">
              <button className="exit" onClick={handleNotificationClose}>
                <FontAwesomeIcon icon={faClose} />
              </button>
              <h2>Follow-Up Due Today</h2>
              <p>
                You have {dueToday.length} leads with Follow Up Date for today:
              </p>
              <ul className="leads-list">
                {dueToday.length > 0 ? (
                  dueToday.map((lead, index) => (
                    <li key={index} className="lead-item">
                      <div className="lead-details-notify">
                        <strong>SeqNo:</strong>{" "}
                        {lead.SalesOpportunities.SequentialNo}
                        <br />
                        <strong>Customer Name:</strong>{" "}
                        {lead.BusinessPartners.CardName}
                        <br />
                        <strong>Contact:</strong>{" "}
                        {lead.BusinessPartners.Cellular}
                      </div>
                      {!readNotifications.has(index) && (
                        <button
                          className="mark-as-read-button"
                          onClick={() => markAsRead(index)}
                        >
                          Mark as Read
                        </button>
                      )}
                    </li>
                  ))
                ) : (
                  <p>No leads due today.</p>
                )}
              </ul>
            </div>
          </div>
        )}
        <DemoModal isVisible={isDemoModalVisible} onClose={closeDemoModal} />
      </Toolbar>
    </AppBar>
  );
};

export default NotificationButton;
