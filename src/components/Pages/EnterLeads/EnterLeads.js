import React, { useState, useEffect } from "react";
import "./EnterLeads.css";
import Sidebar from "../../Sidebar/Sidebar";
import { useSidebar } from "../../../ContextAPI/SidebarContext";
import Select from "react-select";
import { Skeleton } from "antd";
import "../../Dashboard/Allorders.css";
import NotificationButton from "../../../Notification/NotificationButton";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../ContextAPI/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";
import RewardCard from "../../Reward/RewardCard";
import { usePoints } from "../../../ContextAPI/PointsContext";
import { BASE_URL } from '../../../config/apiConfig';

const EnterLeads = () => {
  const { isSidebarOpen } = useSidebar();
  const { addPointsToTable } = usePoints();
  const [productOptions, setProductOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState("");
  const [errors, setErrors] = useState({
    phoneNumber: "",
  });
  const [city, setCity] = useState("");
  const [cities, setCities] = useState([]);
  const [personInCharge, setPersonInCharge] = useState("");
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [isLeadLoading, setIsLeadLoading] = useState(false);
  const [selectedSalesEmpCode, setSelectedSalesEmpCode] = useState("");
  const [newDataOwnerId, setNewDataOwnerId] = useState("");
  const [showRewardCardEnterLead, setShowRewardCardEnterLead] = useState(false);
  const [earnedPointsEnterLead, setEarnedPointsEnterLead] = useState(0);

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, token, navigate]);

  const [formData, setFormData] = useState({
    customerName: "",
    email: "",
    phoneNumber: "",
    category: "",
    state: "",
    stateCode: "",
    city: "",
    pincode: "",
    address: "",
    product1: [],
    product2: [],
    interestLevel: "",
    source: "",
    closingDate: "",
    expectedValue: "",
    personInCharge: "",
    remarks: "",
  });

  const [interestLevels] = useState([
    { value: "3", label: "Very Hot" },
    { value: "2", label: "Hot" },
    { value: "1", label: "Warm" },
    { value: "-1", label: "Cold" },
  ]);

  const [sources] = useState([
    { value: "1", label: "Phone" },
    { value: "2", label: "Direct" },
    { value: "3", label: "Social Media" },
    { value: "4", label: "Employee Lead" },
    { value: "5", label: "Organic Lead" },
    { value: "6", label: "House Of Alt" },
    { value: "7", label: "Service Team Lead" },
    { value: "8", label: "CRM Lead" },
    { value: "9", label: "Expo" },
    { value: "10", label: "May 24 Forecast" },
    { value: "12", label: "Dealer Lead" },
  ]);

  const handleSourceChange = (e) => {
    const selectedSource = e.target.value;
    setFormData((prevFormData) => ({
      ...prevFormData,
      source: selectedSource,
    }));
  };

  const handleInterestChange = (e) => {
    const selectedInterest = e.target.value;
    setFormData((prevFormData) => ({
      ...prevFormData,
      interestLevel: selectedInterest, // Update interestLevel here
    }));
  };

  const stateCityMap = {
    AN: ["Others"],
    AP: ["Others"],
    AR: ["Others"],
    AS: ["Others"],
    BR: ["Others"],
    CG: ["Others"],
    CH: ["Others"],
    DD: ["Others"],
    DL: ["Others"],
    DN: ["Others"],
    GA: ["Others"],
    GJ: ["Ahmedabad", "Others"],
    HR: ["Others"],
    HP: ["Others"],
    JK: ["Others"],
    JH: ["Others"],
    KT: ["Bangalore", "Others"],
    KL: ["Others"],
    LD: ["Others"],
    MP: ["Others"],
    MH: ["Mumbai", "Thane", "Aurangabad", "Pune", "Beed", "Jalna", "Osmanabad", "Nanded", "Latur", "Parbhani", "Hingoli", "Khandesh", "Nasik", "Akola", "Amravati", "Gondia", "Nagpur", "Wardha", "Others"],
    MN: ["Others"],
    ML: ["Others"],
    MZ: ["Others"],
    NL: ["Others"],
    NP: ["Others"],
    OD: ["Others"],
    PN: ["Others"],
    PY: ["Others"],
    RJ: ["Jaipur", "Kota", "Udaipur", "Others"],
    SK: ["Others"],
    TN: ["Others"],
    TS: ["Others"],
    TR: ["Others"],
    UK: ["Others"],
    UP: ["Agra", "Others"],
    WB: ["Others"],
  };

  const stateCodeMap = {
    "Andaman and Nicobar Islands": "AN",
    "Andhra Pradesh": "AP",
    "Arunachal Pradesh": "AR",
    Assam: "AS",
    Bihar: "BR",
    Chhattisgarh: "CG",
    Chandigarh: "CH",
    "Dadra and Nagar Haveli": "DN",
    "Daman and Diu": "DD",
    Delhi: "DL",
    Goa: "GA",
    Gujarat: "GJ",
    Haryana: "HR",
    "Himachal Pradesh": "HP",
    "Jammu and Kashmir": "JK",
    Jharkhand: "JH",
    Karnataka: "KT",
    Kerala: "KL",
    Ladakh: "LD",
    Lakshadweep: "LD",
    "Madhya Pradesh": "MP",
    Maharashtra: "MH",
    Manipur: "MN",
    Meghalaya: "ML",
    Mizoram: "MZ",
    Nagaland: "NL",
    Nepal: "NP",
    Odisha: "OD",
    Punjab: "PN",
    Puducherry: "PY",
    Rajasthan: "RJ",
    Sikkim: "SK",
    "Tamil Nadu": "TN",
    Telangana: "TS",
    Tripura: "TR",
    Uttarakhand: "UK",
    "Uttar Pradesh": "UP",
    "West Bengal": "WB",
  };

  const stateCityPersonMap = {
    AN: { Others: "Sangeetha" },
    AP: { Others: "Avinash Sharma" },
    AR: { Others: "Sangeetha" },
    AS: { Others: "Sangeetha" },
    BR: { Others: "Vijay Sharma" },
    CG: { Others: "Kiran Nanjundiah" },
    CH: { Others: "Kiran" },
    DD: { Others: "Sangeetha" },
    DL: { Others: "Kiran" },
    DN: { Others: "Sangeetha" },
    GA: { Others: "Sadul Singh" },
    GJ: { Ahmedabad: "Darshan Panchal", others: "Darshan Panchal" },
    HR: { Others: "Kiran" },
    HP: { Others: "Kiran" },
    JK: { Others: "Sadul Singh" },
    JH: { Others: "Sadul Singh" },
    KT: { Bangalore: "Sangeetha", Others: "Ramya" },
    KL: { Others: "Sangeetha" },
    LD: { Others: "Sangeetha" },
    MP: { Others: "Kiran" },
    MH: {
      Pune: "Vivek Chahvan",
      Aurangabad: "Pankaj Jangam",
      Beed: "Pankaj Jangam",
      Jalna: "Pankaj Jangam",
      Osmanabad: "Pankaj Jangam",
      Nanded: "Kishan Yadav",
      Latur: "Kishan Yadav",
      Parbhani: "Kishan Yadav",
      Hingoli: "Kishan Yadav",
      Khandesh: "Mayur Rane",
      Nasik: "Mayur Rane",
      Mumbai: "Sudhir Pujar",
      Thane: "Sudhir Pujar",      
      Akola: "Santhosh Deshmukh",
      Amravati: "Santhosh Deshmukh",
      Gondia: "Santhosh Deshmukh",
      Nagpur: "Santhosh Deshmukh",
      Wardha: "Santhosh Deshmukh",
      Others: "Sadul Singh",
    },
    MN: { Others: "Sangeetha" },
    ML: { Others: "Sangeetha" },
    MZ: { Others: "Sangeetha" },
    NL: { Others: "Sangeetha" },
    NP: { Others: "Sangeetha" },
    OD: { Others: "Barun Karmakar" },
    PN: { Others: "Paramjit Singh" },
    PY: { Others: "Sangeetha" },
    RJ: {
      Jaipur: "Aman Raees",
      Kota: "Sadul Singh",
      Udaipur: "Sadul Singh",
      Others: "Sadul Singh",
    },
    SK: { Others: "Sangeetha" },
    TN: { Others: "Varadharaj T U" },
    TS: { Others: "Rajesh Kumar" },
    TR: { Others: "Sangeetha" },
    UK: { Others: "Kiran" },
    UP: { Agra: "Rajeev Sharma", Others: "Sadul Singh" },
    WB: { Others: "Barun Karmakar" },
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phoneNumber") {
      const regex = /^[0-9]{0,10}$/;
      if (regex.test(value)) {
        setFormData((prevFormData) => ({
          ...prevFormData,
          [name]: value,
        }));
        setErrors((prevErrors) => ({
          ...prevErrors,
          [name]: "",
        }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [name]: "Enter only numeric characters (up to 10).",
        }));
      }
    } else {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: value,
      }));
    }
  };

  const handleStateChange = (e) => {
    const selectedState = e.target.value;
    const stateCode = stateCodeMap[selectedState] || selectedState;
    setState(selectedState);
    setFormData((prevFormData) => {
      return {
        ...prevFormData,
        state: selectedState,
      };
    });

    setFormData((prevFormData) => {
      return {
        ...prevFormData,
        stateCode: stateCode,
      };
    });

    const cities = stateCityMap[stateCode] || [];
    setCities(cities);
  };

  const handleCityChange = (e) => {
    const selectedCity = e.target.value;
    setCity(selectedCity);
    setFormData((prevFormData) => ({
      ...prevFormData,
      city: selectedCity,
    }));

    const stateCode = stateCodeMap[state];
    const person = stateCityPersonMap[stateCode]?.[selectedCity] || "";
    setPersonInCharge(person);
    setFormData((prevFormData) => ({
      ...prevFormData,
      personInCharge: person,
    }));
  };

  // const fetchSalesEmpCode = async (id) => {
  //   try {
  //     const response = await fetch(
  //       `${BASE_URL}/salesEmpCode?id=${id}`
  //     );
  //     const data = await response.json();
  //     return data.SalesEmpCode; // Adjust this according to your actual response structure
  //   } catch (error) {
  //     console.error("Error fetching salesEmpCode:", error);
  //     throw new Error("Failed to fetch salesEmpCode");
  //   }
  // };

  const fetchAndSetSalesEmpCode = async () => {
    try {
      if (formData.product1?.[0]?.value === 108 || formData.product2?.[0]?.value === 108) {
        setSelectedSalesEmpCode("69");
        setNewDataOwnerId("583");
        return;
      }
      const response = await axios.get(
        `${BASE_URL}/state_employee_info`
      );
      const employeeData = response.data;
      let matchedEmployee = null;
      if (city.toLowerCase() === "others") {
        matchedEmployee = employeeData.find((emp) => {
          const states = emp.state.split(",").map((state) => state.trim());
          return (
            emp.city.toLowerCase() === "others" &&
            states.includes(formData.stateCode)
          );
        });
      } else {
        matchedEmployee = employeeData.find((emp) => {
          const cities = emp.city
            .split(",")
            .map((city) => city.trim().toLowerCase());
          return cities.includes(city.toLowerCase());
        });
      }
      if (matchedEmployee) {
        setSelectedSalesEmpCode(matchedEmployee.salespersoncode);
        // console.log("employeecodeselected", matchedEmployee.salespersoncode);
        setNewDataOwnerId(matchedEmployee.crmid);
        // console.log("crmid", matchedEmployee.crmid);
      } else {
        setSelectedSalesEmpCode(null);
        console.warn("No matching employee found for the given city or state.");
      }
    } catch (error) {
      console.error("Error fetching employee data:", error);
      setSelectedSalesEmpCode(null);
    }
  };

  useEffect(() => {
    fetchAndSetSalesEmpCode();
  }, [formData.stateCode, formData.city, formData.product1, formData.product2?.[0]?.value]);

  const transformFormData = async (formData) => {
    const product1 = Array.isArray(formData.product1)
      ? formData.product1.map((option) => option.value).join(", ")
      : String(formData.product1);
    const product2 = Array.isArray(formData.product2)
      ? formData.product2.map((option) => option.value).join(", ")
      : String(formData.product2);

    return {
      name: formData.customerName,
      email: formData.email,
      phone: formData.phoneNumber,
      address: formData.address,
      pincode: formData.pincode,
      city: formData.city,
      employeeId: newDataOwnerId,
      state: formData.state,
      stateCode: formData.stateCode,
      category: formData.category,
      interest: formData.interestLevel,
      source: formData.source,
      expdate: formData.closingDate,
      price: formData.expectedValue,
      sname: formData.personInCharge,
      product1,
      product2,
      salesEmp: selectedSalesEmpCode,
      remarks: formData.remarks,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLeadLoading(true);
    const points = 50;
    const activityType = 3;

    try {
      const transformedData = await transformFormData(formData);
      toast.loading("Submitting...");

      const response = await fetch(
        `${BASE_URL}/new_lead_entry_test`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(transformedData),
        }
      );

      const result = await response.json();
      sessionStorage.removeItem("leadsWithDetails");
      sessionStorage.removeItem("leadsData");
      if (response.ok) {
        resetForm();
        sessionStorage.removeItem("leadsWithDetails");
        sessionStorage.removeItem("leadsData");
        const pointsAdded = await addPointsToTable(points, activityType);
        if (pointsAdded) {
          setEarnedPointsEnterLead(points);
          setShowRewardCardEnterLead(true);
        } else {
          setEarnedPointsEnterLead(points);
          setShowRewardCardEnterLead(false);
        }
        toast.dismiss();
        toast.success("Form Submitted Successfully");
      } else if (response.status === 409) {
        throw new Error(result.message || "Business Partner already exists");
      } else {
        throw new Error(result.message || "Something went wrong");
      }
    } catch (error) {
      toast.dismiss();
      toast.error(`Error: ${error.message}`);
    } finally {
      setIsLeadLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      customerName: "",
      email: "",
      phoneNumber: "",
      category: "",
      state: "",
      city: "",
      pincode: "",
      address: "",
      product1: [],
      product2: [],
      enquiryOrLead: "",
      interestLevel: "",
      source: "",
      closingDate: "",
      expectedValue: "",
      personInCharge: "",
      remarks: "",
    });
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/crmpro`);
        const data = await response.json();

        const options = data.map((product) => ({
          value: product.id,
          label: product.pname,
        }));

        setProductOptions(options);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const customStyles = {
    control: (provided) => ({
      ...provided,
      backgroundColor: "white",
      borderRadius: "4px",
      border: "1px solid #ced4da",
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#007bff" : "white",
      color: state.isSelected ? "white" : "black",
    }),
  };

  const handleRadioChange = (e) => {
    const selectedInterest = e.target.value;
    setFormData({
      ...formData,
      enquiryOrLead: e.target.value,
      interestLevel: selectedInterest === "Enquiry" ? "5" : "",
    });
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
            <h1 style={{ position: "relative", top: "5px", left: "23px" }}>
              Enter Leads
            </h1>
            <br />
            <div style={{ position: "relative", right: "5%" }}></div>
          </div>
          <div className="enter-leads-container">
            {isLeadLoading && (
              <div
                className="loading-overlay"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 9999,
                }}
              >
                <div className="lead-submit-loader"></div>
              </div>
            )}
            {loading ? (
              <div className="form-container">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div className="form-group" key={i}>
                    <Skeleton.Input
                      active
                      size="small"
                      style={{
                        width: 120,
                        height: 14,
                        marginBottom: 8,
                        borderRadius: 4,
                      }}
                    />
                    <Skeleton.Input
                      active
                      block
                      style={{ height: 36, borderRadius: 4 }}
                    />
                  </div>
                ))}
                <Skeleton.Button
                  active
                  block
                  style={{ height: 40, borderRadius: 4, marginTop: 12 }}
                />
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="form-container">
              <div className="form-group">
                <label>Customer Name: </label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  Phone Number:{" "}
                  <span style={{ color: "red" }}>(Dont include +91) </span>
                </label>
                <div className="error-message">
                  {errors.phoneNumber && (
                    <span style={{ color: "red" }}>{errors.phoneNumber}</span>
                  )}
                </div>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  pattern="[0-9]{10}"
                  maxLength="10"
                  minLength="10"
                  title="Please enter exactly 10 numeric digits."
                />
              </div>
              <div className="form-group">
                <label>Category:</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select One</option>
                  <option value="Indian Products">Indian Products</option>
                  <option value="Imported Products">Imported Products</option>
                  <option value="Radiology">Radiology</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
              <div className="form-group">
                <label>State: </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleStateChange}
                  required
                >
                  <option value="">Select a state</option>
                  {Object.keys(stateCodeMap).map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group ">
                <label>City:</label>

                <select
                  name="city"
                  value={formData.city}
                  onChange={handleCityChange}
                  required
                >
                  <option value="">Select a city</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Pincode:</label>
                <input
                  type="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  minLength="6"
                  maxLength="6"
                  title="Pincode must be exactly 6 digits"
                  required
                />
              </div>
              <div className="form-group full-width">
                <label>
                  Address:
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    maxLength={100}
                  />
                </label>
              </div>
              <div className="form-group">
                <label>
                  Product 1:
                  <Select
                    name="product1"
                    value={formData.product1}
                    onChange={(selectedOptions) =>
                      setFormData({ ...formData, product1: selectedOptions })
                    }
                    options={productOptions}
                    isMulti
                    styles={customStyles}
                  />
                </label>
              </div>
              <div className="form-group">
                <label>
                  Product 2:
                  <Select
                    name="product2"
                    value={formData.product2}
                    onChange={(selectedOptions) =>
                      setFormData({ ...formData, product2: selectedOptions })
                    }
                    options={productOptions}
                    isMulti
                    styles={customStyles}
                  />
                </label>
              </div>
              <div className="form-group">
                <label>Choose one </label>
                <div className="enquiry-radio-buttons">
                  <label>
                    <input
                      style={{ cursor: "pointer" }}
                      type="radio"
                      name="enquiryOrLead"
                      value="Enquiry"
                      checked={formData.enquiryOrLead === "Enquiry"}
                      onChange={handleRadioChange}
                    />
                    <span
                      className="enquiry-radio-buttons-text"
                      style={{ cursor: "pointer" }}
                    >
                      Is this an Enquiry ?
                    </span>
                  </label>
                  <label>
                    <input
                      style={{ cursor: "pointer" }}
                      type="radio"
                      name="enquiryOrLead"
                      value="closingLead"
                      checked={formData.enquiryOrLead === "closingLead"}
                      onChange={handleRadioChange}
                    />
                    <span
                      className="enquiry-radio-buttons-text"
                      style={{ cursor: "pointer" }}
                    >
                      Is this a Lead ?
                    </span>
                  </label>
                </div>

                {/* Conditionally render the interest level dropdown if 'Closing Lead' is selected */}
                {formData.enquiryOrLead === "closingLead" && (
                  <div className="form-group">
                    <label>
                      Interest Level:
                      <select
                        id="select_page"
                        name="interestLevel"
                        value={formData.interestLevel}
                        onChange={handleInterestChange}
                        required
                      >
                        <option value="">Select one</option>
                        {interestLevels.map((interestLevel) => (
                          <option
                            key={interestLevel.value}
                            value={interestLevel.value}
                          >
                            {interestLevel.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>
                  Source:
                  <select
                    id="select_page"
                    className="form-control"
                    name="source"
                    value={formData.source}
                    onChange={handleSourceChange}
                    required
                  >
                    <option value="">Select One</option>
                    {sources.map((source) => (
                      <option key={source.value} value={source.value}>
                        {source.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="form-group">
                <label>
                  Closing Date:
                  <input
                    type="date"
                    name="closingDate"
                    value={formData.closingDate}
                    onChange={handleChange}
                    min={new Date().toISOString().split("T")[0]}
                    required
                    onFocus={(e) => e.target.showPicker()}
                    onKeyDown={(e) => e.preventDefault()}
                    onInput={(e) => e.preventDefault()}
                  />
                </label>
              </div>
              <div className="form-group">
                <label>
                  Expected Value:
                  <input
                    type="number"
                    name="expectedValue"
                    value={formData.expectedValue}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>
              <div className="form-group">
                <label>
                  Remarks:
                  <textarea
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleChange}
                    required
                    placeholder="Enter your remarks here"
                    rows="4"
                  />
                </label>
              </div>
              {/* <span onClick={handleSampleClick}>Hello</span> */}
              <button
                type="submit"
                className="submit-lead-button"
                disabled={isLeadLoading}
              >
                {isLeadLoading ? "Submitting..." : "Submit Lead"}
              </button>
            </form>
            )}
            {showRewardCardEnterLead && (
              <RewardCard
                points={earnedPointsEnterLead}
                onClose={() => setShowRewardCardEnterLead(false)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default EnterLeads;
