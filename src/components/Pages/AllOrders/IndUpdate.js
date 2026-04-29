import React, { useState, useEffect } from 'react';
import { useParams, Link} from 'react-router-dom';
import Sidebar from '../../Sidebar/Sidebar';
import { ExternalLink } from 'react-feather';
import NotificationButton from '../../../Notification/NotificationButton';
import { useSidebar } from '../../../ContextAPI/SidebarContext';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiConfig';
import './IndUpdate.css'; // Importing the CSS file

const IndUpdate = () => {
    const { isSidebarOpen } = useSidebar();
    const { id } = useParams(); // Get 'id' from URL params
    const [orders, setOrders] = useState([]);
    const [individualOrderDetails, setIndividualOrderDetails] = useState([]);
    const [error, setError] = useState(null);
    const [orderData, setOrderData] = useState(null);
    const [sapPaymentData, setSapPaymentData] = useState(null);
    const baseURL = 'https://chesadentalcare.com/possystem/admin/admin/uploads/product/';
    
    useEffect(() => {
        const fetchOrderData = async () => {
            try {
                const orderURL = `${BASE_URL}/get_orderId?ids=${id}`;
                console.log(`Fetching order details from: ${orderURL}`);
                
                // Fetch general order details
                const orderResponse = await axios.get(orderURL);
                console.log('Order Response:', orderResponse.data);

                if (orderResponse.data.length === 0) {
                    throw new Error('No order data available');
                }
                const orderData = orderResponse.data[0];
                setOrders(orderResponse.data);
                setOrderData(orderData); // Set the order data

                // Use the id from the fetched order data for the individual details request
                const individualURL = `${BASE_URL}/idv_update?id=${orderData.id}`;
                console.log(`Fetching individual order details from: ${individualURL}`);

                // Fetch individual product details
                const individualResponse = await axios.get(individualURL);
                console.log('Individual Order Response:', individualResponse.data);

                if (individualResponse.data.length === 0) {
                    throw new Error('No individual order data available');
                }
                setIndividualOrderDetails(individualResponse.data);

                // Fetch SAP payment data
                const sapResponse = await axios.get(`${BASE_URL}/get_all_orders`);
                const sapOrder = sapResponse.data.find(order => order.OrderNumber.toString() === id.toString());
                if (sapOrder) {
                    setSapPaymentData({
                        TotalDownPayment: sapOrder.TotalDownPayment,
                        PendingAmount: sapOrder.PendingAmount,
                        DownPayments: sapOrder.DownPayments
                    });
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(`Error fetching data: ${error.message}`);
            }
        };

        fetchOrderData();
    }, [id]);

    if (error) {
        return <div className="error-message">Error: {error}</div>;
    }

    if (!orders.length || !individualOrderDetails) {
        return <div className="loading-message">Loading...</div>;
    }

    return (
        <>
            <div className={`sales-dashboard ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`} style={{ backgroundColor: 'rgba(242, 242, 242, 1.97)'}}>
            <div>
                        <NotificationButton />
                </div>
                <div className="header">
                    <h1 className="company-name1" style={{ position: 'relative', top: '5px', left: '23px' }}>Order Details</h1><br />
                    <div style={{ position: "relative", right: "5%" }}>
                    </div>
                </div>
                <Sidebar />
                <div className='IndUpdate-button'>
                    <Link to={`/ind-order-details/${orderData.id}`} state={{ sapOrderNumber: id, sapPaymentData }} className='IndUpdate-action-button'>View All</Link>
                </div>
                <div className="main-content">
                    <div>
                        
                        {error && <p>{error}</p>}
                        <div className="order-container">

                            {individualOrderDetails.map((order, index) => (
                                <div key={index} className="order-card">
                                    
                                    <ul>
                                        <li> {order.product_name}</li>
                                        <li>Quantity: {order.qty}</li>
                                        <li>Price: {order.product_price}</li>
                                        <li>
                                            <img src={`${baseURL}${order.product_image}`} alt="product" className="company-image" />
                                        </li>
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default IndUpdate;
