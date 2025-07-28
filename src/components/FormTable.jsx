import React, { useState, useEffect } from 'react';
import { Box, Stack, Tabs, Tab } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import Swal from 'sweetalert2';

// Import custom components and services
import FilterControls from './Table/FilterControls';
import { getColumnsForSourceType } from './Table/tableColumns';
import { fetchBookings, fetchMyBookings,
   updateQueryStatus ,TrackQueryStatus,
   fetchFlightBookingCities,fetchHotelBookingRooms,
   fetchPackageBookingRooms} from '../service/bookingService';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
const FormTable = () => {
  const [activeTab, setActiveTab] = useState(0); // 0 for All Bookings, 1 for My Bookings
  const [bookingType, setBookingType] = useState('all');
  const [queryByUserCode, setQueryByUserCode] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [cnfCode,seCnfCode] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasInProcessQuery, setHasInProcessQuery] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
const [flightCities, setFlightCities] = useState([]);
const [selectedBookingId, setSelectedBookingId] = useState(null);
const [hotelRooms, setHotelRooms] = useState([]);
const [dialogType, setDialogType] = useState(''); // "Flight" or "Hotel"

const [trackingData, setTrackingData] = useState([]);
const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
const [selectedBookingType, setSelectedBookingType] = useState('');
  
const { user, loading: authLoading, error: authError } = useAuth();
   const [userDetails,setUserDetails] = useState({});
const navigate = useNavigate();
  const handleAddToQuery = async (rowData,action) => {
    console.log("rowData",rowData);
    console.log("action",action);
    
    sessionStorage.setItem('returnToLocation', window.location.pathname);
   
    
    // Navigate based on booking type
    if (rowData.SourceType=== "Flight") {
      if(user.userType===2){
        navigate('/admin/flight', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
            action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/flight', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }
    } else if ((rowData.SourceType === "Hotel"||(rowData.SourceType === "Package"))) {
      if(user.userType===2){
        navigate('/admin/hotel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
            sourceType:rowData.SourceType,
              action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/hotel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
            sourceType:rowData.SourceType,
              action:action // Pass the action type
          } 
        });
      }
    } else if (rowData.SourceType=== "TravelPackage") {
      if(user.userType===2){
        navigate('/admin/travel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/travel', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }
    } else if (rowData.SourceType=== "Visa") {
      if(user.userType===2){
        navigate('/admin/visa', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }else if(user.userType===3){
        navigate('/anchor/visa', { 
          state: { 
            bookingData:rowData,
            isEditing: true,
              action:action // Pass the action type
          } 
        });
      }
    } 
  
  };
   const handleTrackQuery = async (rowData) => {
     console.log("TRACK QUERY",rowData);
     
    try {
      const response = await TrackQueryStatus(rowData.BookingId,rowData.SourceType);
      console.log('Query status updated:', response.data.data);
      setTrackingData(response.data.data);
      setSelectedBookingId(rowData.BookingId);
      setSelectedBookingType(rowData.SourceType);
      setDialogOpen(true);
      setDialogType("Track")

   //   fetchBookingsData(); // Refresh the table
    }catch (error) {
      console.error('Error Track query status:', error);
    }
   }
 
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
      const fetchFunction = (activeTab === 0 || activeTab === 2 || activeTab===3) ? fetchBookings : fetchMyBookings;

      
      const data = await fetchFunction({
        sourceType: bookingType === 'all' ? undefined : bookingType,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        search: searchQuery,
       activetab:activeTab,
       cnfCode:cnfCode,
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
    seCnfCode('');
    fetchBookingsData();
  };
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    
  };
  console.log("activeTab:", activeTab);
 
  console.log(user);
  
  return (
    <Box sx={{ width: '100%', p: 2 ,  }}>
     
      
      {/* Add Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Pending Bookings" />
          <Tab label="My Pending Bookings" />
          <Tab label="All InProgress Bookings" />
            <Tab label="Complted Bookings" />
          {/* {user && (user.userType == 1 || user.userType == 2) &&
  <Tab label="All Bookings" />
} */}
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
          activeTab={activeTab}
          cnfCode={cnfCode}
          seCnfCode={seCnfCode}
        />

<Box sx={{ height: 700, width: '100%' }}>
        <DataGrid
            rows={rows}
            columns={getColumnsForSourceType(bookingType, rows, handleAddToQuery,handleOpenDialogBox, hasInProcessQuery,user.userType,activeTab,handleTrackQuery)}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            loading={loading}
            getRowId={(row) => row.UniqueId}
            getRowClassName={(params) => {
              const createdDate = new Date(params.row.CreatedOn);
              const today = new Date();
              const threeDaysAgo = new Date();
              threeDaysAgo.setDate(today.getDate() - 3);
              
              // Future date (red)
              if (createdDate > today) {
                return 'future-date-row';
              }
              // Last 3 days (green)
              else if (createdDate >= threeDaysAgo) {
                return 'recent-date-row';
              }
              // Older dates (blue)
              else {
                return 'older-date-row';
              }
            }}
            sx={{
              '& .MuiDataGrid-cell': {
                borderRight: '1px solid #e0e0e0',
                borderBottom: '1px solid #e0e0e0'
              },
              '& .MuiDataGrid-columnHeader': {
                borderRight: '1px solid #e0e0e0',
                borderBottom: '2px solid #e0e0e0',
                backgroundColor: '#2e7d32',
                color: 'white'
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#2e7d32',
                color: 'white'
              },
              '& .future-date-row': {
                backgroundColor: '#ffcdd2', // Light red for future dates
                color: 'black',
                '&:hover': {
                  backgroundColor: '#ef9a9a', // Darker red on hover
                  
                },
              },
              '& .recent-date-row': {
                backgroundColor: '#c8e6c9', // Light green for recent dates (last 3 days)
                color: 'black',
                '&:hover': {
                  backgroundColor: '#a5d6a7', // Darker green on hover
                },
              },
              '& .older-date-row': {
                backgroundColor: '#bbdefb', // Light blue for older dates
                color: 'black',
                '&:hover': {
                  backgroundColor: '#90caf9', // Darker blue on hover
                },
              },
            }}
          />
        </Box>
      </Stack>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle>
    {dialogType === 'Flight' && `Flight Cities - Booking #${selectedBookingId}`}
    {dialogType === 'Hotel' && `Hotel Rooms - Booking #${selectedBookingId}`}
    {dialogType === 'Track' && `Track Query - Booking #${selectedBookingId}`}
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
    {dialogType === 'Track' && (
      <>
         {trackingData.length > 0 ? (
            <Stepper orientation="vertical">
              {trackingData.map((track, index) => (
                <Step key={track.id} active={true}>
                  <StepLabel>
                    <Typography variant="subtitle1">
                      <strong>User:</strong> {track.username} ({track.usercode})
                    </Typography>
                  </StepLabel>
                  <StepContent>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        <strong>Status:</strong> {track.querStatus || 'N/A'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                    <strong>Date (UTC):</strong> {new Date(track.create_Time).toUTCString()}

                      </Typography>
                      {track.remarks && (
                        <Typography variant="body2" color="text.secondary">
                          <strong>Remarks:</strong> {track.remarks}
                        </Typography>
                      )}
                    </Box>
                  </StepContent>
                </Step>
              ))}
            </Stepper>
          ) : (
            <Typography>No tracking history found for this booking.</Typography>
          )}</>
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

