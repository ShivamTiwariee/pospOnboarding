import React from 'react';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import TopNav from './TopNav';

export const DashboardLayout = ({ children }) => {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="d-flex w-100 min-vh-100">
      {/* Dynamic Sidebar based on active role */}
      <Sidebar roleName={user?.roleName} />

      {/* Main content body */}
      <div className="d-flex flex-column flex-grow-1 min-vh-100 bg-light layout-main-body">
        <TopNav user={user} />
        
        <main className="flex-grow-1 p-4">
          <div className="container-fluid p-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
