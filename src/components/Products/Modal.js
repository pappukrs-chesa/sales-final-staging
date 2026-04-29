import React from 'react';
import Modal from 'react-modal';
import "./Modal.css"

Modal.setAppElement('#root'); // Set the root element for accessibility

const CustomModal = ({ isOpen, onRequestClose, selectedOrderItems }) => {
  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onRequestClose}
      className="product-modal"
      contentLabel="Order Items"
      style={{
        overlay: {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          overflow: 'auto',
        },
        content: {
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 0, 0, 0.2)',
          padding: '20px',
          position: 'relative',
          maxHeight: '80vh', 
          overflowY: 'auto',
        },
      }}
    >
      <button className="action-button" onClick={onRequestClose}>Close</button>
      <h2>Order Items</h2>
      <table> 
        <thead>
          <tr>
            <th>Product Name</th>
            <th>Quantity</th>
            <th>Item Code</th>
            <th>Line Status</th>
          </tr>
        </thead>
        <tbody>
          {selectedOrderItems.map((order, index) => (
            <tr key={index}>
              <td>{order.ItemDescription}</td>
              <td>{order.Quantity}</td>
              <td>{order.ItemCode}</td>
              <td>{order.LineStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  );
};

export default CustomModal;
