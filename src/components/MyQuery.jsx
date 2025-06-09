// import React, { useState, useEffect } from 'react';
// import {
//   Typography,
//   Divider,
//   Box
// } from '@mui/material';
// import axios from 'axios';
// import { useAuth } from '../context/AuthContext';
// import FlightBookingForm from './FlightBooking/components/FlightBookingForm';
// import dayjs from 'dayjs'; // Import dayjs for date handling
// import { getStatusesByBookingType } from '../service/status';

// const apiUrl = import.meta.env.VITE_API_URL;

// const MyQuoteEditPage = () => {
//   const [quoteData, setQuoteData] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const { user } = useAuth();
//   const [statusOptions, setStatusOptions] = useState([]);

//   useEffect(() => {
//     const fetchStatusOptions = async () => {
//       try {
//         const response = await getStatusesByBookingType(2);
//         if (response.success && response.data) {
//           setStatusOptions(response.data);
//           setBookingStatus(response.data[0].Stat_Desc);
//         }
//       } catch (error) {
//         console.error('Error fetching status options:', error);
//         toast.error('Failed to load booking status options');
//       }
//     };
    
//     fetchStatusOptions();
//   }, []);
//   console.log("quote", quoteData);
  
//   useEffect(() => {
//     const fetchInProcessQueries = async () => {
//       try {
//         setLoading(true);
//         setError(null);
        
//         const response = await axios.get(`${apiUrl}/query-in-process`, {
//           withCredentials: true
//         });
        
//         if (response.data.success) {
//           // If there's flight booking data available, use the first one
//           let data = null;
          
//           if (response.data.data.flightBookings && response.data.data.flightBookings.length > 0) {
//             data = response.data.data.flightBookings[0];
//           } else if (response.data.data.hotelBookings && response.data.data.hotelBookings.length > 0) {
//             data = response.data.data.hotelBookings[0];
//           } else if (response.data.data.travelPackages && response.data.data.travelPackages.length > 0) {
//             data = response.data.data.travelPackages[0];
//           } else if (response.data.data.visaProcesses && response.data.data.visaProcesses.length > 0) {
//             data = response.data.data.visaProcesses[0];
//           }
          
//           if (data) {
//             // Convert string dates to dayjs objects for the DatePicker
//             const formattedData = {
//               ...data,
//               departureDate: data.departureDate ? dayjs(data.departureDate) : null,
//               returnDate: data.returnDate ? dayjs(data.returnDate) : null,
//               segment1Date: data.segment1Date ? dayjs(data.segment1Date) : null,
//               segment2Date: data.segment2Date ? dayjs(data.segment2Date) : null,
//               segment3Date: data.segment3Date ? dayjs(data.segment3Date) : null,
//               // Format any other date fields as needed
//             };
            
//             setQuoteData(formattedData);
//           }
//         }
//       } catch (err) {
//         console.error('Error fetching in-process queries:', err);
//         setError('Failed to fetch data. Please try again.');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchInProcessQueries();
//   }, []);

//   const handleSubmit = async (data) => {
//     console.log('Updated Quote:', data);
//     // Here you would typically send the updated data back to your API
//     alert('Saved (see console)');
//   };

//   return (
//     <Box sx={{ px: 4, py: 2 }}>
//       <Typography variant="h5" gutterBottom>Edit Travel Quote</Typography>
//       <Divider  />

//       {loading && <Typography>Loading...</Typography>}
//       {error && <Typography color="error">{error}</Typography>}

//       {!loading && !error && (
//         <FlightBookingForm 
//           initialData={quoteData} 
//           onSubmit={handleSubmit}
//           submitLabel="Save Changes"
//           isUpdateQuery={true}
//           readOnly={false}
//         />
//       )}
//     </Box>
//   );
// };

// export default MyQuoteEditPage;

import React, { useState } from "react";

import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import { DataGrid } from "@mui/x-data-grid";
import Paper from "@mui/material/Paper";

const columns = [
  { field: "BookingID", headerName: "Booking ID", width: 100 },
  { field: "sourcetype", headerName: "Source Type", width: 120 },
  { field: "name", headerName: "Name", width: 150 },
  { field: "submittedBy", headerName: "Submitted By", width: 150 },
  { field: "status", headerName: "Status", width: 100 },
  { field: "date", headerName: "Booking Date", width: 150 },
];

const rows = [
  { id: 1, BookingID: 1, sourcetype: "Online", name: "John Doe", submittedBy: "Admin", status: "Completed", date: "2023-10-01" },
  { id: 2, BookingID: 2, sourcetype: "Offline", name: "Jane Smith", submittedBy: "User", status: "Inprocess", date: "2023-10-02" },
  { id: 3, BookingID: 3, sourcetype: "Online", name: "Alice Johnson", submittedBy: "Admin", status: "On-Hold", date: "2023-10-03" },
  { id: 4, BookingID: 4, sourcetype: "Offline", name: "Bob Brown", submittedBy: "User", status: "Rejected", date: "2023-10-04" },
  { id: 5, BookingID: 5, sourcetype: "Online", name: "Charlie White", submittedBy: "Admin", status: "Completed", date: "2023-10-05" },
  { id: 6, BookingID: 6, sourcetype: "Offline", name: "Diana Green", submittedBy: "User", status: "Inprocess", date: "2023-10-06" },
  { id: 7, BookingID: 7, sourcetype: "Online", name: "Ethan Black", submittedBy: "Admin", status: "On-Hold", date: "2023-10-07" },
  { id: 8, BookingID: 8, sourcetype: "Offline", name: "Fiona Blue", submittedBy: "User", status: "Rejected", date: "2023-10-08" },
  { id: 9, BookingID: 9, sourcetype: "Online", name: "George Yellow", submittedBy: "Admin", status: "Completed", date: "2023-10-09" },
  { id: 10, BookingID: 10, sourcetype: "Offline", name: "Hannah Purple", submittedBy: "User", status: "Inprocess", date: "2023-10-10" },
];

const paginationModel = { page: 0, pageSize: 5 };

function MyQuoteEditPage() {
  const [value, setValue] = useState("1");

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const statusFilter = {
    '1': 'All',
    '2': 'Inprocess',
    '3': 'On-Hold',
    '4': 'Rejected',
    '5': 'Completed'
  };

  const filteredRows = statusFilter[value] !== 'All'
    ? rows.filter(row => row.status === statusFilter[value])
    : rows;

  return (
    <div>
      <h1>My Query</h1>
      <Box sx={{ width: "100%" }}>
        <TabContext value={value}>
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <TabList onChange={handleChange}>
              <Tab label="All" value="1" />
              <Tab label="Inprocess" value="2" />
              <Tab label="On-Hold" value="3" />
              <Tab label="Rejected" value="4" />
              <Tab label="Completed" value="5" />
            </TabList>
          </Box>
          <TabPanel value={value}>
            <div style={{ height: 400, width: "100%" }}>
              <Paper elevation={3} style={{ padding: "10px" }}>
                <DataGrid
                  rows={filteredRows}
                  columns={columns}
                  initialState={{ pagination: { paginationModel } }}
                  pageSizeOptions={[5, 10]}
                  rowsPerPageOptions={[10]}
                />
              </Paper>
            </div>
          </TabPanel>
        </TabContext>
      </Box>
    </div>
  );
}

export default MyQuoteEditPage;
