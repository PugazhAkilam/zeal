import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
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
  Bookings for {data.name} ({data.bookings?.length || 0})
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
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [nameSearch, setNameSearch] = useState('');
  const [phoneSearch, setPhoneSearch] = useState('');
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
      setFilteredCustomers(data); // Initialize filtered customers with all customers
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
    // Add this after the collapseAll function
    const handleSearch = () => {
      const filtered = customers.filter(customer => {
        const nameMatch = customer.name.toLowerCase().includes(nameSearch.toLowerCase());
        const phoneMatch = customer.phone.toLowerCase().includes(phoneSearch.toLowerCase());
        
        // If both search fields are empty, return all customers
        if (nameSearch === '' && phoneSearch === '') {
          return true;
        }
        
        // If name search is empty, only filter by phone
        if (nameSearch === '') {
          return phoneMatch;
        }
        
        // If phone search is empty, only filter by name
        if (phoneSearch === '') {
          return nameMatch;
        }
        
        // If both search fields have values, return customers that match both criteria
        return nameMatch && phoneMatch;
      });
      
      setFilteredCustomers(filtered);
    };
  // Add this after the previous useEffect
  useEffect(() => {
    handleSearch();
  }, [nameSearch, phoneSearch, customers]);
  return (
    <Box sx={{ 
      p: 3, 
      backgroundColor: isDarkMode ? 'background.paper' : '#fff', 
      boxShadow: 3, 
      borderRadius: 2,
      mt: 5
    }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
  Total Customers: {filteredCustomers.length}
</Typography>

<Stack direction="row" spacing={2} justifyContent="space-between" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={2}>
          <span className="p-input-icon-left">
            <i className="pi pi-search" />
            <InputText 
              placeholder="Search by name" 
              value={nameSearch} 
              onChange={(e) => setNameSearch(e.target.value)} 
              style={{ width: '200px' }}
            />
          </span>
          <span className="p-input-icon-left">
            <i className="pi pi-phone" />
            <InputText 
              placeholder="Search by mobile" 
              value={phoneSearch} 
              onChange={(e) => setPhoneSearch(e.target.value)} 
              style={{ width: '200px' }}
            />
          </span>
        </Stack>
        <Stack direction="row" spacing={2}>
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
      </Stack>

      <div style={{ height: '600px', overflowY: 'auto' }}>
  <DataTable
    value={filteredCustomers} 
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
</div>

    </Box>
  );
};

export default CustomerTable;