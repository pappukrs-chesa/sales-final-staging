import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AuthProvider } from './ContextAPI/AuthContext';
import AppRoutes from './components/Routes/Routes';
import { SidebarProvider } from './ContextAPI/SidebarContext';
import { Toaster } from 'react-hot-toast';
import { PointsProvider } from "./ContextAPI/PointsContext";

function App() {
  return (
    <>
    <AuthProvider> 
      <PointsProvider>
        <Router>
          <SidebarProvider>
            <AppRoutes />
          </SidebarProvider>
        </Router>
        <Toaster position="top-right" reverseOrder={false} />
      </PointsProvider>
    </AuthProvider>
    </>
  );
}

export default App;