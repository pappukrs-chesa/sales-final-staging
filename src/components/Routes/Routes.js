import React , { useState, useEffect }from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import LoginPage from '../LoginSignUp/LoginPage';
import { useLocation } from 'react-router-dom';
import OpenOrders from '../Pages/AllOrders/OpenOrders';
import WaitingOrders from '../Pages/WatingOrders/WaitingOrders';
import Service from "../Service/Service";
import Error404 from '../../ErrorPages/Error404';
import Error500 from '../../ErrorPages/Error500';
import CartPage from '../../Notification/Cartpage/CartPage';
import EnterLeads from '../Pages/EnterLeads/EnterLeads';
import OurTopCompanies from '../Pages/OurTopCompanies/OurTopCompanies';
import CataloguePage from '../Pages/CataloguePage/CataloguePage';
import PurchasePage from '../Pages/PurchasePage/PurchasePage';
import OpenLeads from '../Pages/OpenLead/OpenLeads'
import ViewPage from '../Pages/OpenLead/ViewPage'
import IndUpdate from '../Pages/AllOrders/IndUpdate';
import IndOrderDetails from '../Pages/AllOrders/IndOrderDetails';
import NewOrderForm from '../Pages/AllOrders/NewOrderForm';
import Dealer from '../Pages/Dealer/DealerSelectionPage'
import  Home  from '../Home/Home';
import LeadsCard from '../Home/cards/LeadsCard';
import Achievements from '../Pages/Gamification/Cards/Achievements/Achievements';
import LeaderBoard from '../Pages/Gamification/Cards/LeaderBoard/LeaderBoard';
import TadaSubmit from '../Pages/TADA/TadaSubmit';
import TadaHistory from '../Pages/TADA/TadaHistory';
import TadaManagerApproval from '../Pages/TADA/TadaManagerApproval';
import TadaUnified from '../Pages/TADA/TadaUnified';

const AppRoutes = () => {
  const [ user, setUser ]= useState();
  const location = useLocation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // const token = sessionStorage.getItem('token');
    // if (token) {
    //   setUser({ token });
    //   console.log(token)
    // }
    setUser({ token: 'mock-token' });
    setLoading(false);
  }, []);

  if (loading) {
    return <div className='loader1'>Loading...</div>;
  }

  return (
    <Routes>
    <Route path="/" element={<LoginPage />} />
    <Route path="/404" element={<Error404 />} />
    <Route path="/500" element={<Error500 />} />
    <Route path = "/leadscard" element ={<LeadsCard/>} />
    <Route path = "/achievements" element ={<Achievements/>} />
    <Route path = "/leaderboard" element ={<LeaderBoard/>} />
    
    {user ? (
      <>       
        <Route path="/waiting_orders" element={<WaitingOrders />} />
        <Route path="/home" element={<Home />} />
        <Route path="/open_orders" element={<OpenOrders />} />
        <Route path="cart-page" element={<CartPage />} />
        <Route path="/enter-leads" element={<EnterLeads/>}/>
        <Route path="/service" element={<Service />} />
        <Route path="/our-top-companies" element={<OurTopCompanies/>}/>
        <Route path="/catalogue" element={<CataloguePage/>}/>
        <Route path="/purchase/:name?" element={<PurchasePage />} />       
        <Route path='/open-leads' element={<OpenLeads/>}/>
        <Route path="/lead/:SequentialNo" element={<ViewPage/>} />
        <Route path='/order/:id' element={<IndUpdate/>}/>
        {/* <Route path='/purchasepage/:name' element={<PurchasePage/>}/> */}
        <Route path='/ind-order-details/:id' element={<IndOrderDetails/>}/>
        <Route path='/new-order-form' element={<NewOrderForm/>}/>
        <Route path='/dealer' element={<Dealer/>}/>
        <Route path='/tada/submit' element={<TadaSubmit/>}/>
        <Route path='/tada/history' element={<TadaHistory/>}/>
        <Route path='/tada/approvals' element={<TadaManagerApproval/>}/>
        <Route path='/tada/manage' element={<TadaUnified/>}/>
      </>
    ) : (
      <Route path="*" element={<Navigate to="/" state={{ from: location }} />} />
    )}
  </Routes>
  );
};

export default AppRoutes;

