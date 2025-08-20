import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Grid, TextField, Container, Paper, FormControl, InputLabel, Select, MenuItem, Autocomplete } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AddIcon from '@mui/icons-material/Add';
const apiUrl=import.meta.env.VITE_API_URL;
import { getAllRegions, getAllStatuses ,getStatusesByBookingType} from '../../service/status';
// Add this import at the top
import dayjs from 'dayjs';
//import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import Swal from 'sweetalert2';
// Add these imports at the top
import { useLocation, useNavigate } from 'react-router-dom';
import FlightOldQueryModal from './Modal/FlightOldQueryModal';
dayjs.extend(utc);

const FlightBookingForm = () => {

  const handleSingleDateChange = (newDate) => {
  if (!newDate) return;

  // store only date string
  setDepartureDate(newDate.format("YYYY-MM-DD"));
};

  // Add these at the top of the component
  const location = useLocation();
  const navigate = useNavigate();
  const { bookingData,action:Actions} = location.state || { bookingData: null,action:"pick" };
      
//  console.log("isediting",isEditing);
  
//  console.log(action,"action");
  
     console.log("bookingData",bookingData);
    
  // Convert string dates to dayjs objects
  const convertToDate = (dateString) => {
    if (!dateString) return null;
    return dayjs(dateString);
  };


   const[action,setAction]=useState("pick");
  // Modify your state initializations to use the passed data if available
  const [tripType, setTripType] = useState(bookingData?.tripType || 'Single');
  // Change from string to array
  const [fareType, setFareType] = useState(bookingData?.fareType ? [bookingData?.fareType] : ['Normal']);
  const [departureDate, setDepartureDate] = useState(convertToDate(bookingData?.departureDate));
  const [returnDate, setReturnDate] = useState(convertToDate(bookingData?.returnDate));
 const  [pnrCode,setPNRCode]=useState(bookingData?.pnrCode||'');
  // Add this with your other useState declarations (around line 40-45)
  const[isEditing,setIsEditing]=useState( false);
  const [adults, setAdults] = useState(bookingData?.adults || 1);
  const [bookingType, setBookingType] = useState('Domestic');
  const [children, setChildren] = useState(bookingData?.children || 0);
  const [infants, setInfants] = useState(bookingData?.infants || 0);
  const [childrenAge, setChildrenAge] = useState(bookingData?.childrenAges || '');
  const [mobileNumber, setMobileNumber] = useState(bookingData?.mobileNumber || '');
  const [customername, setCustomerName] = useState(bookingData?.customername || '');
  const [bookingStatus, setBookingStatus] = useState(bookingData?.BookingStatus || 'Pending');
  const [tripTypeDetails, setTripTypeDetails] = useState(bookingData?.tripTypeDetails || '');
  // Add this with your other useState declarations (around line 40-45)
  const [remarks, setRemarks] = useState(bookingData?.remarks || '');
  const [statusOptions, setStatusOptions] = useState([]);
   const [reissues,setReissues] = useState('');
  // Updated cityPairs state to include departureDate
  const [cityPairs, setCityPairs] = useState([{ from: '', to: '', departureDate: null }]);
  
  console.log("bookingstatus",bookingStatus);
   console.log("reissues",reissues);
   
  // Add this useEffect after your other useEffect hooks
  useEffect(() => {
    const fetchBookingById = async () => {
      // Only fetch if we have a BookingId
      if (bookingData?.BookingId || bookingData?.id) {
        try {
          const bookingId = bookingData?.BookingId || bookingData?.id;
          const response = await axios.get(`${apiUrl}/flight/bookings/${bookingId}`, {
            withCredentials: true
          });
          console.log("response",response);
          
          if (response.data.success && response.data.bookings.length > 0) {
            const fetchedBooking = response.data.bookings[0];
            
            console.log("fetchedBooking",fetchedBooking);
            

            // Update all the form fields with the fetched data
            setTripType(fetchedBooking.tripType || 'Single');
            setBookingType(fetchedBooking.bookingType || 'Domestic');
            // Convert string to array or use existing array
// ... existing code ...
// Convert string to array or use existing array
setFareType(fetchedBooking.fareType ? 
  (typeof fetchedBooking.fareType === 'string' ? 
    fetchedBooking.fareType.split(', ').map(item => item.trim()) : 
    fetchedBooking.fareType) : 
  ['Normal']);
// ... existing code ...
            setDepartureDate(convertToDate(fetchedBooking.departureDate));
            setReturnDate(convertToDate(fetchedBooking.returnDate));
            setAdults(fetchedBooking.adults || 1);
            setChildren(fetchedBooking.children || 0);
            setInfants(fetchedBooking.infants || 0);
            setChildrenAge(fetchedBooking.childrenAges || '');
            setMobileNumber(fetchedBooking.mobileNumber || '');
            setCustomerName(fetchedBooking.customername || '');
            setBookingStatus(fetchedBooking.BookingStatus || 'Pending');
            setRemarks(fetchedBooking.remarks || '');
            setBookingStatus(fetchedBooking.bookingStatus);
            setPNRCode(fetchedBooking.cnfCode || '');
            setReissues(fetchedBooking.reissues || '');
            setIsEditing(true); // Set editing mode if we fetched a booking
            setAction(Actions || 'pick'); // Set action based on passed prop
            // Handle city pairs if available
            if (fetchedBooking.CityNames) {
              try {
                const cityNamesData = typeof fetchedBooking.CityNames === 'string' 
                  ? JSON.parse(fetchedBooking.CityNames) 
                  : fetchedBooking.CityNames;
                  
                if (Array.isArray(cityNamesData) && cityNamesData.length > 0) {
                  const formattedCityPairs = cityNamesData.map(city => ({
                    from: city.FromCity,
                    to: city.ToCity,
                    departureDate: city.departureDate ? dayjs(city.departureDate) : null
                  }));
                  
                  setCityPairs(formattedCityPairs);
                }
              } catch (error) {
                console.error('Error parsing city pairs data:', error);
              }
            }
            
          //  toast.success('Booking data loaded successfully');
          }
        } catch (error) {
          console.error('Error fetching booking by ID:', error);
          toast.error('Failed to load booking data');
        }
      }
    };
    
    fetchBookingById();
  }, [bookingData?.BookingId, bookingData?.id, apiUrl,location]);
console.log("isediting",isEditing);

  // Updated addCityPair function to include departureDate
  const addCityPair = () => {
    const lastPair = cityPairs[cityPairs.length - 1];
    setCityPairs([...cityPairs, { 
      from: lastPair.to, 
      to: '', 
      departureDate: null 
    }]);
  };
  const handleDeleteCityPair = (idx) => {
  // Do not allow deleting last remaining pair!
  if (cityPairs.length === 1) return;
  setCityPairs(cityPairs.filter((_, i) => i !== idx));
};

  console.log("render");
  
  // Reset form function
  const resetForm = () => {
    setTripType('Single');
    setFareType(['Normal']);

    setDepartureDate(null);
    setReturnDate(null);
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setChildrenAge('');
    setMobileNumber('');
    setCustomerName('');
    setBookingStatus('Pending');
    setRemarks('');
    setCityPairs([{ from: '', to: '', departureDate: null }]);
  };
  
  const handleCancel = () => {
    // Check if we came from another page (like MyQuery)
    const returnPath = sessionStorage.getItem('returnToLocation');
    
    if (isEditing) {
      // If we have a return path, navigate back to it
      navigate(returnPath);
    } else {
      // Otherwise, just reset the form
      resetForm();
    }
  };
  
  // Add these new state variables for city options
  const [fromCityOptions, setFromCityOptions] = useState([]);
  const [toCityOptions, setToCityOptions] = useState([]);
  const getAllRegionsfetch=async()=>{
    try{
      const response = await getAllRegions(bookingType); // Pass the bookingType state
      if(response.success){
        // Extract region names from the objects
        const regionNames = response.data.map(region => `${region.Region_Name} - (${region.Region_Id})`);

        setFromCityOptions(regionNames);
        setToCityOptions(regionNames);
        // If we're editing and have city pairs, set the options to include them
        if (isEditing && bookingData && bookingData.CityNames) {
          const cityNamesData = typeof bookingData.CityNames === 'string'
          ? JSON.parse(bookingData.CityNames)
          : bookingData.CityNames;

          if (Array.isArray(cityNamesData) && cityNamesData.length > 0) {
            const formattedCityPairs = cityNamesData.map(city => ({
              from: city.FromCity,
              to: city.ToCity,
              departureDate: city.departureDate ? dayjs(city.departureDate) : null
            }))
          }
        }
      }

    }
    catch(error){
      console.error('Error fetching regions:',error);
      toast.error('Failed to load regions');
    }
  };
  useEffect(()=>{
    
    getAllRegionsfetch();
  },[bookingType]);

  console.log(fromCityOptions,toCityOptions,"fromto");
      
  const handleCityChange = (index, field, value) => {
    const newCityPairs = [...cityPairs];
    newCityPairs[index][field] = value;
    setCityPairs(newCityPairs);

    // Add to options if not already present (case insensitive)
    if (field === 'from' && value.trim() !== '' && !fromCityOptions.some(opt => opt.toLowerCase() === value.toLowerCase())) {
      setFromCityOptions([...fromCityOptions, value]);
    } else if (field === 'to' && value.trim() !== '' && !toCityOptions.some(opt => opt.toLowerCase() === value.toLowerCase())) {
      setToCityOptions([...toCityOptions, value]);
    }
  };

  // // New function to handle date changes for city pairs
  // const handleCityDateChange = (index, newDate) => {
  //   const newCityPairs = [...cityPairs];
  //   newCityPairs[index].departureDate = newDate;
  //   setCityPairs(newCityPairs);
  // };
//       const handleCityDateChange = (index, newDate) => {
//   if (!newDate) return;
//   const newCityPairs = [...cityPairs];
//   newCityPairs[index].departureDate = newDate.format("DD-MM-YYYY"); 
//   setCityPairs(newCityPairs);
// };
const handleCityDateChange = (index, newDate) => {
  if (!newDate) return;
  const newCityPairs = [...cityPairs];
  // Force UTC midnight
  newCityPairs[index].departureDate = dayjs(newDate).utc(true).startOf("day");
  setCityPairs(newCityPairs);
};
  const handleSubmit = async () => {

    
  let isValid = true;

  // Validate Mobile Number
  if (!mobileNumber.trim()) {
    alert("Please enter the Mobile Number");
    isValid = false;
  }

  // Validate Customer Name
  if (!customername.trim()) {
    alert("Please enter the Customer Name");
    isValid = false;
  }

  // Validate PNR Code (only when status is COMPLETED)
  if (bookingStatus === "COMPLETED" && (!pnrCode || pnrCode.trim() === "")) {
    alert("Please enter the CNF Code (PNR Code)");
    isValid = false;
  }

  if (!isValid) return;

    try {
      const formData = {
        tripType,
        fareType,
        bookingType,
        departureDate,
        returnDate,
        passengers: {
          adults,
          children,
          infants,
          childrenAge
        },
        mobileNumber,
        customername,
        bookingStatus,
        remarks: remarks,
        cityPairs  ,
        pnrCode
      };

      let response;
      console.log("formdata",formData);
   if (action === "cancel") {
  // Show confirmation dialog
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: "Do you want to cancel this flight booking?",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Yes, cancel it!',
    cancelButtonText: 'No, keep it'
  });

  // Only proceed if user confirmed
  if (result.isConfirmed) {
    try {
      // await axios.put(`${apiUrl}/status/bookingcancel/${bookingData.BookingId||bookingData.id}`, {
      //   bookingStatus: "BookingCancelled",
      //   table: "FlightBookings",
      //   remarks: formData.remarks,
      // },{
      //   withCredentials: true
      // });
       const data = {
    ...formData,           // existing formData properties
    isreissues: 1,
    action:"cancel",      // add isreissues = 1
    reissuesquery:bookingData.BookingId  || bookingData.id// or provide your reissuesquery value here
  };

  response = await axios.post(`${apiUrl}/flight/bookings`, data, {
    withCredentials: true,
  });
      toast.success("Booking cancelled successfully!");
      const returnPath = sessionStorage.getItem('returnToLocation') || '/';
      navigate(returnPath);
    } catch (error) {
      console.error('Error canceling booking:', error);
      toast.error('Failed to cancel booking');
    }
  }
  return; // Exit if cancellation was not confirmed
}
else if (action === "reissue") {
  // Define form data with the two properties
  const data = {
    ...formData,           // existing formData properties
    isreissues: 1,
    action:"reissue",      // add isreissues = 1
    reissuesquery:bookingData.BookingId  || bookingData.id// or provide your reissuesquery value here
  };

  response = await axios.post(`${apiUrl}/flight/bookings`, data, {
    withCredentials: true,
  });
}

      else if (isEditing && bookingData) {
        // Update existing booking
        response = await axios.put(`${apiUrl}/flight/bookings/${bookingData.BookingId||bookingData.id}`, formData, {
          withCredentials: true
        });
      // } else if(action === "reissue") {
      //  response = await axios.post(`${apiUrl}/flight/bookings`, formData, {
      //     withCredentials: true
      //   });
       }
      
      else {
        // Create new booking
        response = await axios.post(`${apiUrl}/flight/bookings`, formData, {
          withCredentials: true
        });
      }
      
      if (response.data.success) {
        // Reset form fields
        resetForm();
        setFromCityOptions([]);
        setToCityOptions([]);
        getAllRegionsfetch();

        // Show success message
        toast.success(isEditing ? 'Booking updated successfully!' : 'Booking created successfully!');
        
        // If we're editing, return to the previous page
        if (isEditing) {
          const returnPath = sessionStorage.getItem('returnToLocation') || '/my-query';
          navigate(returnPath);
        }
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      // Show validation errors if any
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors
          .map(err => err.msg)
          .join('\n');
        alert(`Validation errors:\n${errorMessages}`);
      } else {
        alert('An error occurred while creating the booking');
      }
    }
  };

  
  // Add this state at the top with your other state variables
  const [hasLoaded, setHasLoaded] = useState(false);
  
  useEffect(() => {
    const fetchStatusOptions = async () => {
      // Skip if already loaded
      if (hasLoaded) return;
      
      try {
        const response = await getStatusesByBookingType(2);
        if (response.success && response.data) {
          setStatusOptions(response.data);
          setBookingStatus(response.data[0].Stat_Desc);
          setHasLoaded(true); // Mark as loaded
        }
      } catch (error) {
        console.error('Error fetching status options:', error);
        toast.error('Failed to load booking status options');
      }
    };
    
    fetchStatusOptions();
  }, [hasLoaded]); // Add hasLoaded to dependencies
  // Add this function after your state declarations
  const fetchCustomerByMobile = async (mobile) => {
    try {
      // Check if the mobile number is exactly 10 digits
      if (mobile.length !== 10) return;
      
      // Make API call to check if user exists with this mobile number
      const response = await axios.get(`${apiUrl}/check-customer`, {
        params: { mobileNumber: mobile },
        withCredentials: true
      });
      
      if (response.data.success && response.data.customer) {
        // If customer exists, set the customer name
        setCustomerName(response.data.customer.user_Name || '');
      }
      if(response.data.success===false){
        toast.info(response.data.message);
        setCustomerName('');
      }
    } catch (error) {
      console.error('Error fetching customer details:', error);
      // Don't show error to user, just silently fail
      // This allows manual entry if lookup fails
    }
  };
  const datePickerProps = {
    slotProps: {
      textField: {
        fullWidth: true,
        margin: 'normal',
      },
    },
  };
const handleRoundtripDepartureChange = (newDate) => {
  if (!newDate) return;
  setDepartureDate(newDate.format("YYYY-MM-DD")); // store only date
};

const handleRoundtripReturnChange = (newDate) => {
  if (!newDate) return;
  setReturnDate(newDate.format("YYYY-MM-DD")); // store only date
};

 const [open, setOpen] = useState(false);
   const [oldQuery, setOldQuery] = useState(null);
  // useEffect(() => {
  //   if (reissues) {
  //     axios
  //       .get(`${apiUrl}/hotel-booking2/${reissues}`,{
  //         withCredentials: true
  //       })
  //       .then((res) => setOldQuery(res.data))
  //       .catch((err) => console.error("Error fetching old query:", err));
  //   }
  // }, [reissues, apiUrl]);

  return (
    <Container sx={{ p: 2, mx: 'auto' }}>
    <Paper elevation={3} sx={{ pl: 4, pr: 4 ,pb:4,pt:1}}>
       <Box sx={{display: 'flex', gap:2}}>
  <Typography variant="h6" gutterBottom>
          Flight Booking Form
        </Typography>
         {reissues && (
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => setOpen(true)}
                  style={{ marginBottom: "1rem" }}
                >
                  View Old Query
                </Button>
              )}
       </Box>
      
      <FlightOldQueryModal
  open={open}
  onClose={() => setOpen(false)}
  reissues={reissues}
  apiUrl={apiUrl}
/>
        <Grid container spacing={4}>
          <Grid item xs={4}>
          <TextField
          disabled={isEditing || action === "reissue" || action === "cancel"}
              fullWidth
              label="Mobile Number"
              placeholder="90000 80000"
              margin="normal"
          
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value);
                // Check if mobile number is 10 digits
                if (e.target.value.length === 10) {
                  // Fetch customer details by mobile number
                  fetchCustomerByMobile(e.target.value);
                }
              }}
            />
          </Grid>
          <Grid item xs={4}>
            <TextField
              fullWidth
              label="Name"
              disabled={isEditing || action === "reissue" || action === "cancel"}
              placeholder="Enter Customer name"
              margin="normal"
              value={customername}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </Grid>
           <Grid item xs={4} sm={4}>
            <FormControl fullWidth margin="normal"
             disabled={  action === "cancel"}
            >
              <InputLabel>Trip Type</InputLabel>
              <Select
                value={tripType}
                label="Trip Type"
                onChange={(e) => setTripType(e.target.value)}
              >
                <MenuItem value="Single">Single</MenuItem>
                <MenuItem value="Roundtrip">Roundtrip</MenuItem>
                <MenuItem value="Multicity">Multicity</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Trip Type and Fare Type */}
        <Grid container spacing={4}>
         
          <Grid item xs={6} sm={8}>
            <Autocomplete
              freeSolo
              fullWidth
              multiple
               disabled={  action === "cancel"} // disable autocomplete
              options={["Normal", "Refundable", "Non-Refundable"]}
              value={fareType}
              onChange={(event, newValue) => setFareType(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Fare Type"
                  margin="normal"
                  fullWidth
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth margin="normal"     disabled={  action === "cancel"} >
              <InputLabel >Booking Type</InputLabel>
              <Select
                value={bookingType}
                onChange={(e) => {
                  setBookingType(e.target.value);
                  if (e.target.value === 'Domestic') {
                   // setSelectedCountry('');
                    //setCityOptions(indianCities);
                  }
                }}
                label="Booking Type"
              
              >
                <MenuItem value="Domestic">Domestic</MenuItem>
                <MenuItem value="International">International</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        
        {/* Updated City Pairs with Date Fields */}
        {cityPairs.map((pair, index) => (
          <Grid container spacing={2} key={index} sx={{ mt: index > 0 ? 2 : 0 }}>
            <Grid item xs={tripType==='Roundtrip' ? 6 : 4}>
              <Autocomplete
                freeSolo
                options={fromCityOptions}
                inputValue={pair.from}
                    disabled={ action === "cancel"} 
                onInputChange={(event, newValue, reason) => {
                  if (reason !== 'reset') {
                    handleCityChange(index, 'from', newValue);
                  }
                }}
                onChange={(event, newValue) => {
                  handleCityChange(index, 'from', newValue || '');
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    label={`From ${index + 1}`}
                    placeholder="Enter departure city"
                    margin="normal"
                  />
                )}
              />
            </Grid>
            <Grid item xs={tripType==='Roundtrip' ? 6 : 4}>
              <Autocomplete
                freeSolo
                    disabled={  action === "cancel"} 
                options={toCityOptions}
                inputValue={pair.to}
                onInputChange={(event, newValue, reason) => {
                  if (reason !== 'reset') {
                    handleCityChange(index, 'to', newValue);
                  }
                }}
                onChange={(event, newValue) => {
                  handleCityChange(index, 'to', newValue || '');
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    label={`To ${index + 1}`}
                    placeholder="Enter destination city"
                    margin="normal"
                  />
                )}
              />
            </Grid>
            <Grid item xs={tripType === 'Multicity' ? 3 : 4}>
             {tripType==='Multicity' && 
  <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker
      label={`Departure Date ${index + 1}`}
      value={pair.departureDate ? dayjs(pair.departureDate) : null} 
      onChange={(newValue) => handleCityDateChange(index, newValue)}
      disabled={action === "cancel"}
      format="DD-MM-YYYY"
      slotProps={{
        textField: {
          fullWidth: true,
          margin: 'normal',
        },
      }}
    />
  </LocalizationProvider>
}

{tripType === 'Single' && (
  <LocalizationProvider dateAdapter={AdapterDayjs}>
    <DatePicker
      label="Departure Date"
      value={departureDate ? dayjs(departureDate) : null}
      onChange={handleSingleDateChange}
      format="DD-MM-YYYY"
      disabled={action === "cancel"}
      {...datePickerProps}
    />
  </LocalizationProvider>
)}

            </Grid>
            {tripType === 'Multicity' && cityPairs.length > 1 && (
      <Grid item xs={1}>
        <IconButton
          aria-label="delete"
          color="error"
          onClick={() => handleDeleteCityPair(index)}
          disabled={action === 'cancel'}
         sx={{ mt: 3 }}
         
        >
          <DeleteIcon />
        </IconButton>
      </Grid>
    )}
          </Grid>
        ))}

        {/* Add City Button for Multicity */}
        {tripType === 'Multicity' && cityPairs[cityPairs.length - 1].departureDate && (
          <Button
            variant="outlined"
            onClick={addCityPair}
            sx={{ mt: 2 }}
            startIcon={<AddIcon />}
          >
            Add City
          </Button>
        )}

        {/* Date Pickers for Single and Roundtrip */}
        <LocalizationProvider dateAdapter={AdapterDayjs}>
         
      {tripType === 'Roundtrip' && (
  <Grid container spacing={2}>
    <Grid item xs={6}>
      <DatePicker
        label="Departure Date"
        value={departureDate ? dayjs(departureDate) : null}
        format="DD-MM-YYYY"
        onChange={handleRoundtripDepartureChange}
        disabled={action === "cancel"}
        {...datePickerProps}
      />
    </Grid>
    <Grid item xs={6}>
      <DatePicker
        label="Return Date"
        value={returnDate ? dayjs(returnDate) : null}
        format="DD-MM-YYYY"
        onChange={handleRoundtripReturnChange}
        disabled={action === "cancel"}
        {...datePickerProps}
      />
    </Grid>
  </Grid>
)}

        </LocalizationProvider>

        {/* Passenger Info */}
        <Typography variant="subtitle1" sx={{ mt: 2 }}>
          Number of Passengers
        </Typography>
        <Grid container spacing={2}>
          {['Adults', 'Children', 'Infants'].map((label, index) => (
            <Grid item xs={4} key={index}>
              <TextField
                label={label}
                value={label === 'Adults' ? adults : label === 'Children' ? children : infants}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 0;
                  if (label === 'Adults') setAdults(Math.max(0, value));
                  else if (label === 'Children') setChildren(Math.max(0, value));
                  else setInfants(Math.max(0, value));
                }}
                type="text"
                fullWidth
                  disabled={  action === "cancel"}
              />
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={2} sx={{ mt: 1 }}>
          
          { isEditing && (
            <Grid item xs={6}>
         {action !== 'cancel' && action !== 'reissue' && (
  <FormControl fullWidth margin="normal">
    <InputLabel>Booking Status</InputLabel>
    <Select 
      value={bookingStatus}
      onChange={(e) => setBookingStatus(e.target.value)}
      label="Booking Status"
    >
      {statusOptions.length > 0 ? (
        statusOptions.map((status) => (
          <MenuItem key={status.Id} value={status.Stat_Desc}>
            {status.Stat_Desc}
          </MenuItem>
        ))
      ) : (
        <>
          <MenuItem key="pending" value="Pending">Pending</MenuItem>
          <MenuItem key="inprogress" value="InProgress">InProgress</MenuItem>
          <MenuItem key="completed" value="Completed">Completed</MenuItem>
        </>
      )}
    </Select>
  </FormControl>
)}

          </Grid>
          )}
  
          {bookingStatus === "COMPLETED" && (
            <>
            <Grid item  xs={action !== 'cancel' && action !== 'reissue' ? 6 : 12}>
              <TextField
                fullWidth
                name="pnrCode"
                label="CNF CODE"
                placeholder="Enter CNF Code"
                margin="normal"
                value={pnrCode || ""}
                onChange={(e) => setPNRCode(e.target.value)}
                required
                  disabled={action === 'cancel' }
              />
            </Grid>
            {/* {(action === "reissue" || action === "cancel") && (
  <>
            <Grid item xs={12}>
  <Typography variant="subtitle1" sx={{ mt: 2 }}>
           Update New Travel Date based on Triptype {tripType}
            </Typography>
            </Grid>
          
              {cityPairs.map((pair, index) => (
                <> 
                 
                   < Grid item xs={4}>
                    <Grid container spacing={2} key={index}>
                   <Typography variant="subtitle1" sx={{ ml: 5, mb: 1,mt:2 }}>
                    Travel Dates for City {index + 1} </Typography>
                    </Grid>
              {tripType==='Multicity' && 
                <LocalizationProvider dateAdapter={AdapterDayjs}>
               <DatePicker
  label={`Departure Date ${index + 1}`}
  value={pair.departureDate}
  onChange={(newValue) => handleCityDateChange(index, newValue)}
  format="DD-MM-YYYY"
  slotProps={{
    textField: {
      fullWidth: true,
      margin: 'normal',
      InputProps: {
        readOnly: action === 'cancel',
      },
      disabled: action === 'cancel',
    },
  }}
/>

              </LocalizationProvider>
              }
            
            </Grid></>
        
   ))}
              <LocalizationProvider dateAdapter={AdapterDayjs}>
          {tripType === 'Single' && (
            <Grid container spacing={2} sx={{ ml: 2 }}>
              <Grid item xs={4}>
                <DatePicker
                  label="Departure Date"
                  value={departureDate}
                  format="DD-MM-YYYY"
                  onChange={(newValue) => setDepartureDate(newValue)}
                  {...datePickerProps}
                   slotProps={{
    textField: {
      fullWidth: true,
      margin: 'normal',
      InputProps: {
        readOnly: action === 'cancel',
      },
      disabled: action === 'cancel',
    },
  }}
                />
              </Grid>
            </Grid>
          )}
          {tripType === 'Roundtrip' && (
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <DatePicker
                  label="Departure Date"
                  value={departureDate}
                     format="DD-MM-YYYY"
                  onChange={(newValue) => setDepartureDate(newValue)}
                  {...datePickerProps}
                   slotProps={{
    textField: {
      fullWidth: true,
      margin: 'normal',
      InputProps: {
        readOnly: action === 'cancel',
      },
      disabled: action === 'cancel',
    },
  }}
                />
              </Grid>
              <Grid item xs={6}>
                <DatePicker
                  label="Return Date"
                  value={returnDate}
                     format="DD-MM-YYYY"
                  onChange={(newValue) => setReturnDate(newValue)}
                  {...datePickerProps}
                   slotProps={{
    textField: {
      fullWidth: true,
      margin: 'normal',
      InputProps: {
        readOnly: action === 'cancel',
      },
      disabled: action === 'cancel',
    },
  }}
                />
              </Grid>
            </Grid>
          )}
        </LocalizationProvider></> )} */}
        </>
        
            
          )}

          
          </Grid>

        {/* Remarks */}
        <TextField
          fullWidth
          name="remarks"
          label="Remarks"
          placeholder="Enter any additional notes or remarks here..."
          multiline
          rows={3}
          margin="normal"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />
        
        {/* Update Buttons */}
        <Grid container spacing={2} sx={{ mt: 2, justifyContent: 'center' }}>
          <Grid item>
            {action !== 'cancel' && (
  <Button variant="contained" color="error" onClick={handleCancel}>
    Cancel
  </Button>
)}

          </Grid>
          <Grid item>
          <Button
  variant="contained"
  color={
    action === 'cancel'
      ? 'error'
      : action === 'reissue'
        ? 'warning'
        : isEditing
          ? 'primary'
          : 'success'
  }
  onClick={handleSubmit}
>
  {
    action === 'reissue'
      ? 'Recreating Booking Query'
      : action === 'cancel' && bookingStatus?.toLowerCase() === 'completed'
        ? 'Cancel Completed Booking'
        : isEditing
          ? 'Update Booking'
          : 'Book Flight'
  }
</Button>

          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default FlightBookingForm;
