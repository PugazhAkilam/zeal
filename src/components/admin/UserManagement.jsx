import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
// Remove the static theme import
// import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import axios from 'axios';
import { useTheme } from '../../context/ThemeContext'; // Import the theme context
const apiurl=import.meta.env.VITE_API_URL;

// Dynamic theme import
import('primereact/resources/themes/lara-light-blue/theme.css');

const statusTemplate = (rowData) => {
  const severity = rowData.status === 'Active' ? 'success' : 'danger';
  return <Tag value={rowData.status} severity={severity} style={{ margin: '4px 0' }} />;
};

const bookingStatusTemplate = (rowData) => {
  let severity;
  const data = rowData.status;
  const statusName = data.toLowerCase();
  switch(statusName){
      case 'completed':
      case 'confirmed':
      case 'approved':
        severity='success';
        break;
      case 'rejected': 
        severity='danger'
        break;
      case 'pending':
        severity='warning'
        break;
      case 'on hold':
        severity='info'
        break;
      case 'in-process':
      case 'in process':
      case 'in progress':
      case 'inprogress':
        severity='primary'
        break;
      default:
        severity='light';
        break;
    }
  return <Tag value={rowData.status} severity={severity} style={{ margin: '4px 0' }} />;
};

const rowExpansionTemplate = (data) => {
  const { isDarkMode } = useTheme(); // Get the current theme mode
  
  if (!data.bookings.length) return <Typography sx={{ m: 2, color: 'text.secondary' }}>No bookings available.</Typography>;

  return (
    <Box sx={{ 
      p: 2, 
      borderTop: '1px solid #ddd', 
      backgroundColor: isDarkMode ? '#1e1e1e' : '#fafafa', 
      borderRadius: 1 
    }}>
      <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
        Bookings for {data.name}
      </Typography>
      <DataTable value={data.bookings} responsiveLayout="scroll">
        <Column field="id" header="Booking ID" />
        <Column field="date" header="Date" />
        <Column field="type" header="Type" />
        <Column field="amount" header="Amount" />
        <Column field="status" header="Status" body={bookingStatusTemplate} />
      </DataTable>
    </Box>
  );
};

const CustomerTable = () => {
  const [expandedRows, setExpandedRows] = useState(null);
  const [customers, setCustomers] = useState([]);
  const { isDarkMode } = useTheme(); // Get the current theme mode

  // Dynamic theme loading based on dark mode
  useEffect(() => {
    // Remove any existing PrimeReact theme
    const existingThemeLinks = document.querySelectorAll('link[href*="primereact/resources/themes"]');
    existingThemeLinks.forEach(link => link.remove());
    
    // Add the appropriate theme based on dark mode
    const themeLink = document.createElement('link');
    themeLink.rel = 'stylesheet';
    themeLink.href = isDarkMode 
      ? 'https://cdn.jsdelivr.net/npm/primereact@9.6.2/resources/themes/lara-dark-blue/theme.css'
      : 'https://cdn.jsdelivr.net/npm/primereact@9.6.2/resources/themes/lara-light-blue/theme.css';
    document.head.appendChild(themeLink);
    
    return () => {
      // Clean up when component unmounts
      themeLink.remove();
    };
  }, [isDarkMode]);

  useEffect(() => {
    const getAllCustomers = async () => {
      const response = await axios.get(`${apiurl}/auth/user-summary`);
      const data = await response.data;
      console.log("data",data);
      setCustomers(data);
    }
    getAllCustomers();
  },[]);
      
  const expandAll = () => {
    let _expandedRows = {};
    customers.forEach((c) => (_expandedRows[c.id] = true));
    setExpandedRows(_expandedRows);
  };

  const collapseAll = () => {
    setExpandedRows(null);
  };

  return (
    <Box sx={{ 
      p: 3, 
      backgroundColor: isDarkMode ? 'background.paper' : '#fff', 
      boxShadow: 3, 
      borderRadius: 2,
      mt: 5
    }}>
      <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button 
          label="Expand All" 
          icon="pi pi-plus" 
          onClick={expandAll} 
          className="p-button-text" 
          style={{ 
            backgroundColor: isDarkMode ? '#42a5f5' : '#1976d2', 
            color: 'white' 
          }} 
        />
        <Button 
          label="Collapse All" 
          icon="pi pi-minus" 
          onClick={collapseAll} 
          className="p-button-text" 
          style={{ 
            backgroundColor: isDarkMode ? '#616161' : '#9e9e9e', 
            color: 'white' 
          }} 
        />
      </Stack>

      <DataTable
        value={customers}
        expandedRows={expandedRows}
        onRowToggle={(e) => setExpandedRows(e.data)}
        rowExpansionTemplate={rowExpansionTemplate}
        dataKey="id"
        responsiveLayout="scroll"
        className="p-datatable-gridlines p-datatable-sm"
      >
        <Column expander style={{ width: '3em' }} />
        <Column field="id" header="Customer ID" sortable />
        <Column field="name" header="Name" sortable />
        <Column field="Bookings" header="No.Bookings" />
        <Column field="phone" header="Phone" />
      
        <Column body={statusTemplate} header="Status" />
      </DataTable>
    </Box>
  );
};

export default CustomerTable;