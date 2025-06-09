import React, { useState, useEffect } from 'react';
import { Box, Stack, Tabs, Tab } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import Swal from 'sweetalert2';

// Import custom components and services
import FilterControls from '../Table/FilterControls';
import { getColumnsForSourceType } from '../Table/tableColumns';
import { fetchBookings, fetchMyBookings, updateQueryStatus } from '../../service/bookingService';

const FormTable = () => {
  const [activeTab, setActiveTab] = useState(0); // 0 for All Bookings, 1 for My Bookings
  const [bookingType, setBookingType] = useState('all');
  const [queryByUserCode, setQueryByUserCode] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasInProcessQuery, setHasInProcessQuery] = useState(false);
  
  const handleAddToQuery = async (rowData) => {
    try {
      const response = await updateQueryStatus(rowData, 'In-Process');
      
      if (response.data.success) {
        console.log('Query status updated successfully');
        // Optionally refresh data
        fetchBookingsData();
      }
    } catch (error) {
      console.error('Error updating query status:', error);
      
      const msg = error.response?.data?.message || 'Something went wrong';
      
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: msg,
        confirmButtonColor: '#d33'
      });
    }
  };
  
  const fetchBookingsData = async () => {
    try {
      setLoading(true);
      
      // Choose which API to call based on active tab
      const fetchFunction = activeTab === 0 ? fetchBookings : fetchMyBookings;
      
      const data = await fetchFunction({
        sourceType: bookingType === 'all' ? undefined : bookingType,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        search: searchQuery
      });

      const bookings = data.data;
      const userCodeFromAPI = data.queryByUserCode;

      setRows(bookings);
      setQueryByUserCode(userCodeFromAPI);

      // Check for in-process queries
      const hasInProcess = bookings.some(
        booking => booking.queryStatus === 'In-Process' && booking.queryByUserCode === userCodeFromAPI
      );

      setHasInProcessQuery(hasInProcess);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingsData();
  }, [bookingType, activeTab]); // Added activeTab as dependency

  const handleSearch = () => {
    fetchBookingsData();
  };

  const handleClear = () => {
    setBookingType('all');
    setStartDate(null);
    setEndDate(null);
    setSearchQuery('');
    fetchBookingsData();
  };
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  
  return (
    <Box sx={{ width: '100%', p: 2 }}>
     
      
      {/* Add Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="All Bookings" />
          <Tab label="My Bookings" />
        </Tabs>
      </Box>
      
      <Stack spacing={2}>
        <FilterControls
          bookingType={bookingType}
          setBookingType={setBookingType}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleSearch={handleSearch}
          handleClear={handleClear}
        />

        <DataGrid
          rows={rows}
          columns={getColumnsForSourceType(bookingType, rows, handleAddToQuery, hasInProcessQuery)}
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          autoHeight
          loading={loading}
          getRowId={(row) => row.UniqueId}
          sx={{
            '& .MuiDataGrid-cell': {
              borderRight: '1px solid #e0e0e0',
              borderBottom: '1px solid #e0e0e0'
            },
            '& .MuiDataGrid-columnHeader': {
              borderRight: '1px solid #e0e0e0',
              borderBottom: '2px solid #e0e0e0',
              backgroundColor: '#1976d2',
              color: 'white'
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#1976d2',
              color: 'white'
            }
          }}
        />
      </Stack>
    </Box>
  );
};

export default FormTable;