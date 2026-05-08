import React from 'react';
import Sidebar from '../../../Sidebar/Sidebar';
import { useSidebar } from '../../../../ContextAPI/SidebarContext';
import '../../../Dashboard/Allorders.css';

const TadaShell = ({ children }) => {
  const { isSidebarOpen } = useSidebar();
  return (
    <div className={`sales-dashboard ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      <Sidebar />
      <div className="main-content" style={{ overflowY: 'auto' }}>
        {children}
      </div>
    </div>
  );
};

export default TadaShell;
