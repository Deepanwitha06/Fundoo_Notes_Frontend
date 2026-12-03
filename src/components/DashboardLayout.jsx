import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ReminderNotification from './ReminderNotification';

/**
 * Authenticated application shell providing the top search/profile navbar
 * and collapsible navigation sidebar around nested page routes.
 *
 * @author Deepanwitha
 */
export const DashboardLayout = () => {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSidebarToggle = () => {
    setIsSidebarExpanded((previousState) => !previousState);
  };

  return (
    <div className="layout-root">
      <Navbar
        onToggleSidebar={handleSidebarToggle}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <div className="layout-body">
        <Sidebar isExpanded={isSidebarExpanded} />
        <main
          className={`layout-content ${
            isSidebarExpanded ? 'content-margin-expanded' : 'content-margin-collapsed'
          }`}
        >
          <Outlet context={{ searchQuery, setSearchQuery }} />
        </main>
      </div>
      <ReminderNotification />
    </div>
  );
};

export default DashboardLayout;
