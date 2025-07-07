import React, { useState, useEffect } from 'react';
import { Box, Stack, Tabs, Tab } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import Swal from 'sweetalert2';

// Import custom components and services
import FilterControls from './Table/FilterControls';
import { getColumnsForSourceType } from './Table/tableColumns';
import { fetchBookings, fetchMyBookings,
   updateQueryStatus ,
   fetchFlightBookingCities,fetchHotelBookingRooms,
   fetchPackageBookingRooms} from '../service/bookingService';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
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
  const [dialogOpen, setDialogOpen] = useState(false);
const [flightCities, setFlightCities] = useState([]);
const [selectedBookingId, setSelectedBookingId] = useState(null);
const [hotelRooms, setHotelRooms] = useState([]);
const [dialogType, setDialogType] = useState(''); // "Flight" or "Hotel"
const { user, loading: authLoading, error: authError } = useAuth();
  
const navigate = useNavigate();
  const handleAddToQuery = async (rowData) => {
    console.log("rowData",rowData);
    sessionStorage.setItem('returnToLocation', window.location.pathname);
   
    
    // Navigate based on booking type
    if (rowData.SourceType=== "Flight") {
      if(user.userType===2){
        navigate('/admin/flight', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/flight', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }
    } else if ((rowData.SourceType === "Hotel"||(rowData.SourceType === "Package"))) {
      if(user.userType===2){
        navigate('/admin/hotel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
            sourceType:rowData.SourceType
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/hotel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
            sourceType:rowData.SourceType
          } 
        });
      }
    } else if (rowData.SourceType=== "TravelPackage") {
      if(user.userType===2){
        navigate('/admin/travel', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/travel', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }
    } else if (rowData.SourceType=== "Visa") {
      if(user.userType===2){
        navigate('/admin/visa', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/visa', { 
          state: { 
            bookingData:rowData,
            isEditing: true
          } 
        });
      }
    } 
    // try {
    //   const response = await updateQueryStatus(rowData, 'IN PROGRESS');
      
    //   if (response.data.success) {
    //     console.log('Query status updated successfully');
    //     // Optionally refresh data
    //     fetchBookingsData();
    //   }
    // } catch (error) {
    //   console.error('Error updating query status:', error);
      
    //   const msg = error.response?.data?.message || 'Something went wrong';
      
    //   Swal.fire({
    //     icon: 'error',
    //     title: 'Update Failed',
    //     text: msg,
    //     confirmButtonColor: '#d33'
    //   });
    // }
  };
   console.log('flightCities:', flightCities);
   
   const handleOpenDialogBox = async (rowData) => {
    try {
      console.log('Opening dialog box for row:', rowData);
  
      setSelectedBookingId(rowData.BookingId);
  
      if (rowData.SourceType === 'Flight') {
        setDialogType('Flight');
        const response = await fetchFlightBookingCities(rowData.BookingId);
        if (Array.isArray(response.data)) {
          setFlightCities(response.data);
        } else {
          setFlightCities([]);
        }
      } else if (rowData.SourceType === 'Hotel') {
        setDialogType('Hotel');
        const response = await fetchHotelBookingRooms(rowData.BookingId,rowData.SourceType);
        if (Array.isArray(response.data)) {
          setHotelRooms(response.data);
        } else {
          setHotelRooms([]);
        }
      }else if (rowData.SourceType === 'Package') {
        setDialogType('Package');
        console.log("sdfdsf",rowData.SourceType);
        
        const response = await fetchPackageBookingRooms(rowData.BookingId,rowData.SourceType);
        if (Array.isArray(response.data)) {
          setHotelRooms(response.data);
        } else {
          setHotelRooms([]);
        }
      } else {
        setDialogType('');
        setFlightCities([]);
        setHotelRooms([]);
      }
  
      setDialogOpen(true);
    } catch (error) {
      console.error('Error fetching booking details:', error);
      setFlightCities([]);
      setHotelRooms([]);
      setDialogOpen(true); // Open anyway to show error/empty
    }
  };
  
  

  const fetchBookingsData = async () => {
    try {
      setLoading(true);
      
      // Choose which API to call based on active tab
      const fetchFunction = (activeTab === 0 || activeTab === 2) ? fetchBookings : fetchMyBookings;

      
      const data = await fetchFunction({
        sourceType: bookingType === 'all' ? undefined : bookingType,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        search: searchQuery,
       activetab:activeTab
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
  console.log("activeTab:", activeTab);
 
  console.log(user);
  
  return (
    <Box sx={{ width: '100%', p: 2 }}>
     
      
      {/* Add Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Pending Bookings" />
          <Tab label="My Pending Bookings" />
          {user && (user.userType == 1 || user.userType == 2) &&
  <Tab label="All Bookings" />
}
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
          columns={getColumnsForSourceType(bookingType, rows, handleAddToQuery,handleOpenDialogBox, hasInProcessQuery)}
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
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle>
    {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
    {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
  </DialogTitle>
  <DialogContent>
    {dialogType === 'Flight' && (
      <>
        {flightCities.length > 0 ? (
          <ul>
            {flightCities.map((city, index) => (
              <li key={city.CityId || index}>
                {city.CityOrder}. {city.FromCity} → {city.ToCity}  ({(city.DepartureDate)||(city.ReturnDate)})
              </li>
            ))}
          </ul>
        ) : (
          <p>No Flight Cities Found</p>
        )}
      </>
    )}

    {dialogType === 'Hotel' && (
      <>
        {hotelRooms.length > 0 ? (
          <ul>
            {hotelRooms.map((room, index) => (
              <li key={room.RoomId || index}>
                Room {room.RoomNumber}: {room.Adults} Adults, {room.CWB} CWB, {room.CNB} CNB, {room.Infants} Infants
              </li>
            ))}
          </ul>
        ) : (
          <p>No Hotel Rooms Found</p>
        )}
      </>
    )}
      {dialogType === 'Package' && (
      <>
        {hotelRooms.length > 0 ? (
          <ul>
            {hotelRooms.map((room, index) => (
              <li key={room.RoomId || index}>
                Room {room.RoomNumber}: {room.Adults} Adults, {room.CWB} CWB, {room.CNB} CNB, {room.Infants} Infants
              </li>
            ))}
          </ul>
        ) : (
          <p>No Package Rooms Found</p>
        )}
      </>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setDialogOpen(false)} color="primary" variant="contained">
      Close
    </Button>
  </DialogActions>
</Dialog>



    </Box>
  );
};

export default FormTable;


// import React, { useState } from 'react';
// import {
//   Box, Stack, Tabs, Tab, Dialog, DialogTitle,
//   DialogContent, DialogActions, Button
// } from '@mui/material';
// import { DataGrid } from '@mui/x-data-grid';
// import Swal from 'sweetalert2';

// import FilterControls from './Table/FilterControls';
// import { getColumnsForSourceType } from './Table/tableColumns';
// import { useAuth } from '../context/AuthContext';
// import useBookings, {
//   updateBookingQueryStatus,
//   useBookingDialog
// } from '../hooks/useFormTable';

// const FormTable = () => {
//   const [activeTab, setActiveTab] = useState(0);
//   const [bookingType, setBookingType] = useState('all');
//   const [startDate, setStartDate] = useState(null);
//   const [endDate, setEndDate] = useState(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const { user } = useAuth();

//   const {
//     rows, loading, queryByUserCode, hasInProcessQuery, refetch
//   } = useBookings(bookingType, activeTab, startDate, endDate, searchQuery);

//   const {
//     dialogType, selectedBookingId, flightCities, hotelRooms,
//     openDialog, setDialogType, setFlightCities, setHotelRooms
//   } = useBookingDialog();

//   const [dialogOpen, setDialogOpen] = useState(false);

//   const handleTabChange = (_, newValue) => setActiveTab(newValue);

//   const handleSearch = () => refetch();
//   const handleClear = () => {
//     setBookingType('all');
//     setStartDate(null);
//     setEndDate(null);
//     setSearchQuery('');
//     refetch();
//   };

//   const handleAddToQuery = async (rowData) => {
//     try {
//       const response = await updateBookingQueryStatus(rowData, 'IN PROGRESS');
//       if (response.data.success) {
//         refetch();
//       }
//     } catch (err) {
//       Swal.fire({
//         icon: 'error',
//         title: 'Update Failed',
//         text: err.response?.data?.message || 'Something went wrong',
//         confirmButtonColor: '#d33'
//       });
//     }
//   };

//   const handleOpenDialogBox = async (rowData) => {
//     await openDialog(rowData);
//     setDialogOpen(true);
//   };

//   return (
//     <Box sx={{ width: '100%', p: 2 }}>
//       <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
//         <Tabs value={activeTab} onChange={handleTabChange}>
//           <Tab label="Pending Bookings" />
//           <Tab label="My Pending Bookings" />
//           {user && (user.userType == 1 || user.userType == 2) && <Tab label="All Bookings" />}
//         </Tabs>
//       </Box>

//       <Stack spacing={2}>
//         <FilterControls
//           bookingType={bookingType}
//           setBookingType={setBookingType}
//           startDate={startDate}
//           setStartDate={setStartDate}
//           endDate={endDate}
//           setEndDate={setEndDate}
//           searchQuery={searchQuery}
//           setSearchQuery={setSearchQuery}
//           handleSearch={handleSearch}
//           handleClear={handleClear}
//         />

//         <DataGrid
//           rows={rows}
//           columns={getColumnsForSourceType(
//             bookingType,
//             rows,
//             handleAddToQuery,
//             handleOpenDialogBox,
//             hasInProcessQuery
//           )}
//           pageSize={10}
//           rowsPerPageOptions={[10, 25, 50]}
//           autoHeight
//           loading={loading}
//           getRowId={(row) => row.UniqueId}
//         />
//       </Stack>

//       <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
//         <DialogTitle>
//           {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
//           {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
//         </DialogTitle>
//         <DialogContent>
//           {dialogType === 'Flight' && (
//             flightCities.length > 0 ? (
//               <ul>
//                 {flightCities.map((c, i) => (
//                   <li key={c.CityId || i}>{c.CityOrder}. {c.FromCity} → {c.ToCity}</li>
//                 ))}
//               </ul>
//             ) : <p>No Flight Cities Found</p>
//           )}

//           {dialogType === 'Hotel' && (
//             hotelRooms.length > 0 ? (
//               <ul>
//                 {hotelRooms.map((r, i) => (
//                   <li key={r.RoomId || i}>
//                     Room {r.RoomNumber}: {r.Adults} Adults, {r.CWB} CWB, {r.CNB} CNB, {r.Infants} Infants
//                   </li>
//                 ))}
//               </ul>
//             ) : <p>No Hotel Rooms Found</p>
//           )}
//         </DialogContent>
//         <DialogActions>
//           <Button onClick={() => setDialogOpen(false)} color="primary" variant="contained">
//             Close
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </Box>
//   );
// };

// export default FormTable;
