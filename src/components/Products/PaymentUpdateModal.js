import React, { useState } from "react";
import { X } from "react-feather";
import axios from "axios";
import { toast } from "react-hot-toast";
import "./PaymentUpdateModal.css";
import { BASE_URL } from '../../config/apiConfig';

const PaymentUpdateModal = ({ isOpen, onClose, orderId, orderNumber }) => {
  const [formData, setFormData] = useState({
    amount: "",
    glnCode: "",
    payId: "",
    transferDate: "",
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setReceiptFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.amount || !formData.glnCode || !formData.payId || !formData.transferDate) {
      toast.error("Please fill all fields");
      return;
    }

    if (!receiptFile) {
      toast.error("Please upload a receipt");
      return;
    }

    setIsSubmitting(true);
    const formDataToSend = new FormData();
    formDataToSend.append("orderId", orderId);
    formDataToSend.append("orderNumber", orderNumber);
    formDataToSend.append("amount", formData.amount);
    formDataToSend.append("glnCode", formData.glnCode);
    formDataToSend.append("payId", formData.payId);
    formDataToSend.append("transferDate", formData.transferDate);
    if (receiptFile) {
      formDataToSend.append("receipt", receiptFile);
    }

    try {
      await axios.post(`${BASE_URL}/payment-update`, formDataToSend, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      toast.success("Payment updated successfully!");
      onClose();
      setFormData({ amount: "", glnCode: "", payId: "", transferDate: "" });
      setReceiptFile(null);
    } catch (error) {
      toast.error("Failed to update payment");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal-content">
        <div className="payment-modal-header">
          <h2>Update Payment</h2>
          <X className="close-icon" onClick={onClose} />
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="Enter amount"
              required
            />
          </div>
          <div className="form-group">
            <label>GLN Code</label>
            <select
              name="glnCode"
              value={formData.glnCode}
              onChange={handleChange}
              required
            >
              <option value="">Select One</option>
                <option value="31207">ICICI Bank A/c 055105001187</option>
                <option value="31212">Ashva Cantrol a/c</option>
                <option value="31211">UBI A/C NO: 114011160000001</option>
            </select>
          </div>
          <div className="form-group">
            <label>Pay ID</label>
            <input
              type="text"
              name="payId"
              value={formData.payId}
              onChange={handleChange}
              placeholder="Enter Pay ID"
              maxLength={12}
              required
            />
          </div>
          <div className="form-group">
            <label>Transfer Date</label>
            <input
              type="date"
              name="transferDate"
              value={formData.transferDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Upload Receipt <span style={{ color: "red" }}>*</span></label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
            />
          </div>
          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentUpdateModal;
