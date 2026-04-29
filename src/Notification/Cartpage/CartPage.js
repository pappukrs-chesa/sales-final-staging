import React from 'react';
import Sidebar from '../../components/Sidebar/Sidebar'; // Adjust the import path as necessary
import './CartPage.css';
import { useSidebar } from '../../ContextAPI/SidebarContext';
import { useCart } from '../../ContextAPI/CartContext'; // Import the useCart hook
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { DeleteOutlined } from '@ant-design/icons';
import { toPostTax, getGstRate } from '../../utils/taxHelper';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
};


const CartPage = () => {
    const { isSidebarOpen } = useSidebar();
    const [specs, setSpecs] = useState(null)
    const { cart, removeFromCart } = useCart(); // Use the cart context
    const navigate = useNavigate();

    console.log('Cart:', cart);

    const handleRemoveFromCart = (uniqueNumber) => {
        console.log(`Removing product with unique ID ${uniqueNumber}`);
        removeFromCart(uniqueNumber);
        toast.success('Item removed from cart');
    };

    const getPriceForItem = (item) => {
        return  item.sapPrice;
    };

    // Woson Autoclaves Bundle Logic
    const calculateWosonDiscount = () => {
        if (!cart || cart.length === 0) return { discount: 0, freeDistiller: false };

        const wosonTanda = cart.find(item => item.code === 'ATC/WOS/001');
        const waterDistiller = cart.find(item => item.code === 'STE 404');
        const priceList = sessionStorage.getItem('PriceList');

        if (wosonTanda && waterDistiller) {
            if (priceList === '3' || priceList === '4') {
                return { discount: toPostTax(waterDistiller.sapPrice, waterDistiller.taxcode) * waterDistiller.quantity, freeDistiller: true };
            }
            if (priceList === '1') return { discount: 3500, freeDistiller: false };
            if (priceList === '2') return { discount: 6000, freeDistiller: false };
        }
        return { discount: 0, freeDistiller: false };
    };

    const wosonBundle = calculateWosonDiscount();

    // Pre-tax subtotal
    const preTaxSubtotal = cart?.reduce((sum, item) => sum + (Number(item.sapPrice) || 0) * (item.quantity || 1), 0) || 0;

    // Tax breakdown by GST rate
    const taxBreakdown = cart?.reduce((acc, item) => {
        const rate = item.gstRate || getGstRate(item.taxcode);
        const preTax = (Number(item.sapPrice) || 0) * (item.quantity || 1);
        const tax = preTax * (rate / 100);
        if (!acc[rate]) acc[rate] = { preTax: 0, tax: 0 };
        acc[rate].preTax += preTax;
        acc[rate].tax += tax;
        return acc;
    }, {}) || {};
    const totalTax = Object.values(taxBreakdown).reduce((s, v) => s + v.tax, 0);
    const postTaxSubtotal = preTaxSubtotal + totalTax;
    const grandTotal = postTaxSubtotal - wosonBundle.discount;

    const handleCheckout = () => {
        const checkoutData = {
            cartItems: cart,
            specs: specs,
            wosonBundle: {
                discount: wosonBundle.discount,
                freeDistiller: wosonBundle.freeDistiller
            }
        };

        navigate('/new-order-form', { state: checkoutData });
    };

    return (
        <div className={`sales-dashboard ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <Sidebar />
            {/* <NewOrderForm onData={cartWithUniqueNumbers}/> */}
            <div className="cart-page-content">
                <h1>Your Cart</h1>
                <table className="cart-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Product</th>
                            <th>Suction</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Value</th>
                            <th>Color</th>
                            <th>Specification</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cart?.map((item) => {
                            const isFreeDistiller = wosonBundle.freeDistiller && item.code === 'STE 404';
                            return (
                            <tr key={item.uniqueNumber} style={isFreeDistiller ? {backgroundColor: '#d4edda'} : {}}>
                                <td>{item.uniqueNumber}</td>
                                <td>{item.name} {isFreeDistiller && <span style={{color: '#28a745', fontWeight: 'bold'}}>(FREE)</span>}</td>
                                <td>{item.suctionType || "Not Applicable"}</td>
                                <td>{formatCurrency(toPostTax(item.sapPrice, item.taxcode))}</td>
                                <td>{item.quantity}</td>
                                <td>{isFreeDistiller ? formatCurrency(0) : formatCurrency(toPostTax(item.sapPrice, item.taxcode) * item.quantity)}</td>
                                <td>{item.color || 'None'}</td>
                                <td>{item.remarks}</td>
                                <td>
                                <button
                                className="remove-btn"
                                onClick={() => handleRemoveFromCart(item.uniqueNumber)}
                                aria-label="Remove from cart"
                            >
                                <DeleteOutlined style={{ fontSize: '20px', color: '#ff4d4f' }} />
                            </button>
                                </td>
                            </tr>
                            );
                        })}
                    </tbody>
                </table>

                <div className="remarks-order-summary">
                    <label htmlFor="remarks" style={{fontSize: '20px', marginBottom: '10px'}}>Remarks:</label>
                    <div className="remarks-section">
                        <textarea value={specs}
                            onChange={(e) => setSpecs(e.target.value)} className="remarks-content" placeholder="Write your remarks..."></textarea>
                    </div>

                    <div className="order-summary">
                        <h3>Order Summary</h3>
                        <table>
                            <tbody>
                                <tr>
                                    <td>Pre-Tax ({cart?.length || 0} items):</td>
                                    <td>{formatCurrency(preTaxSubtotal)}</td>
                                </tr>
                                {Object.entries(taxBreakdown)
                                    .sort(([a], [b]) => Number(a) - Number(b))
                                    .map(([rate, { tax }]) => (
                                    <tr key={rate} style={{color: '#166534', backgroundColor: '#F0FDF4'}}>
                                        <td>GST {rate}%:</td>
                                        <td>{formatCurrency(tax)}</td>
                                    </tr>
                                ))}
                                <tr>
                                    <td>Subtotal (incl. GST):</td>
                                    <td>{formatCurrency(postTaxSubtotal)}</td>
                                </tr>
                                {wosonBundle.discount > 0 && (
                                    <tr style={{color: '#28a745', fontWeight: 'bold'}}>
                                        <td>Woson Bundle Discount:</td>
                                        <td>- {formatCurrency(wosonBundle.discount)}</td>
                                    </tr>
                                )}
                                <tr>
                                    <td>Transportation:</td>
                                    <td>Additional</td>
                                </tr>
                                <tr style={{fontWeight: 'bold', borderTop: '2px solid #F97316'}}>
                                    <td>Grand Total (incl. GST):</td>
                                    <td>{formatCurrency(grandTotal)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <button 
                className="proceed-button" 
                onClick={handleCheckout} 
                disabled={!cart || cart.length === 0}
                style={{
                    cursor: !cart || cart.length === 0 ? 'not-allowed' : 'pointer',
                    backgroundColor: !cart || cart.length === 0 ? '#ccc' : '#28a745',
                    color: '#fff',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '5px',
                }}
                 >
                    Continue to Checkout
                    </button>
            </div>

        </div>
    );
};

export default CartPage;
