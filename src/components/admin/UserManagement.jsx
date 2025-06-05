import React, { useState } from 'react';
import { Box, Typography, Tabs, Tab } from '@mui/material';
import CustomerList from './CustomerList';
import AdminManagement from './AdminManagement';
import TravelAgentList from './TravelAgentList';

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        User Management
      </Typography>
      <Tabs value={activeTab} onChange={handleTabChange}>
        <Tab label="Customers" />
        <Tab label="Admins" />
        <Tab label="Travel Agents" />
      </Tabs>
      {activeTab === 0 && <CustomerList />}
      {activeTab === 1 && <AdminManagement />}
      {activeTab === 2 && <TravelAgentList />}
    </Box>
  );
};

export default UserManagement;