import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  TextField, 
  Button, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  OutlinedInput,
  Chip,
  Paper,
  Container
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getLocationsByBookingType, getStatusesByBookingType } from '../../service/status';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
const apiUrl=import.meta.env.VITE_API_URL;
import { fallbackCountryOptions, visaTypeOptions } from '../../utils/visaConstants';
import Swal from 'sweetalert2';
import VisaQueryModal from './Modal/VisaProcessModal';
function VisaPocess() {

  const [countries, setCountries] = useState([]);
  const [visaType, setVisaType] = useState('');
  const [travelDate, setTravelDate] = useState(null);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [childrenAges, setChildrenAges] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [visaStatus, setVisaStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [customername,setCustomerName] = useState('');
  const [bookingStatus, setBookingStatus] = useState('Pending');
  const [countryOptions,setCoutryOptions]=useState([]);
  const [reissues,setReissues] = useState('');


  const [statusOptions, setStatusOptions] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [pnrCode, setPNRCode] = useState('');
const pageState = location.state || {};
//const bookingData = pageState.bookingData || null;
//const isEditing = pageState.isEditing || false;
//const action = pageState.action || "pick";
console.log(reissues,"reissues");

  useEffect(() => {
    const fetchCountries = async () => {
      try{
        const res=await getLocationsByBookingType({category:"Visa"})
        if(res.success){
          setCoutryOptions(res.data);
          console.log("res.data",res.data);
        }else{
          toast.error("Failed to fetch countries");
        }
       }catch(error){
        console.error("Error fetching countries:", error);
       }
    };
    fetchCountries();
  
  },[])
 useEffect(() => {
  const fetchStatusOptions = async () => {
    try {
      const response = await getStatusesByBookingType(5);
      if (response.success && response.data) {
        setStatusOptions(response.data);
        // Always set default status to the first option if not editing
        if (!isEditing && !location.state?.bookingData) {
          setBookingStatus(response.data[0]?.Stat_Desc || 'Pending');
        }
      }
    } catch (error) {
      console.error('Error fetching status options:', error);
      toast.error('Failed to load booking status options');
      // Set a fallback status
      setBookingStatus('Pending');
    }
  };
  
  fetchStatusOptions();
}, [isEditing, location.state]);
  const handleCountryChange = (event) => {
    const { target: { value } } = event;
    setCountries(typeof value === 'string' ? value.split(',') : value);
  };
  // ... existing code ...
      const action = pageState.action || 'create';

      
  // Check if we're in edit mode and populate form fields
  useEffect(() => {
    if (location.state && location.state.bookingData && location.state.isEditing) {
      const bookingData = location.state.bookingData;
   console.log("location.state");
   
      setIsEditing(true);
      setBookingId(bookingData.BookingId || bookingData.visa_id);
       
      console.log("bookingData",bookingData);
      console.log("bookingData",bookingData.TravelDate,bookingData.travel_date,bookingData.DepartureDate);
      console.log("edit",isEditing);
      console.log("action",location.state.action);
      
        
      // Set form fields based on booking data
      if (bookingData.Countries || bookingData.countries) {
        const countriesArray = (bookingData.Countries || bookingData.countries || '').split(', ');
        setCountries(countriesArray.filter(country => country.trim() !== ''));
      }
      
      setVisaType(bookingData.VisaType || bookingData.visa_type || '');
      
      // Handle travel date with dayjs
      if (bookingData.TravelDate || bookingData.travel_date||bookingData.DepartureDate) {
        setTravelDate(dayjs(bookingData.DepartureDate
 ||bookingData.TravelDate || bookingData.travel_date));
      }
      
      setAdults(bookingData.Adults || bookingData.adults || 1);
      setChildren(bookingData.Children || bookingData.children || 0);
      setInfants(bookingData.Infants || bookingData.infants || 0);
      setChildrenAges(bookingData.ChildrenAges || bookingData.children_ages || '');
      setMobileNumber(bookingData.MobileNumber || bookingData.mobile_number || '');
      setVisaStatus(bookingData.VisaStatus || bookingData.visa_status || '');
      setBookingStatus(bookingData.BookingStatus || bookingData.booking_status || 'Pending');
      setRemarks(bookingData.Remarks || bookingData.remarks || '');
      setCustomerName(bookingData.CustomerName || bookingData.customername || '');
      setPNRCode(bookingData.cnfCode|| bookingData.cnf_code || '');
      setReissues(bookingData.reissues || '');
    }
  }, [location]);
   

  console.log("bookingStatus",bookingStatus);
  
  const handleSubmit = async (event) => {
    if (event) event.preventDefault();
   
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

    const countrie = countries.join(", "); 
    
    const formData = {
      countrie,
      visaType,
      travelDate: travelDate?.format('YYYY-MM-DD'),
      adults,
      children,
      infants,
      childrenAges,
      mobileNumber,
      visaStatus:  bookingStatus,
    pnrCode,
      remarks,
      customer_name: customername
    };

    try {
      let response;
        if(action === "cancel") {
      // Add SweetAlert confirmation
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: "Do you want to cancel this booking?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, cancel it!',
        cancelButtonText: 'No, keep it'
      });

      // If user confirms, proceed with cancellation
      if (result.isConfirmed) {
        // response = await axios.put(`${apiUrl}/status/bookingcancel/${bookingId}`, {
        //   bookingStatus: "BookingCancelled",
        //   table: "VisaProcess",
        //   remarks: formData.remarks,
        // },{
        //   withCredentials: true
        // });
         const data = {
      ...formData,           // existing formData properties
      isreissues: 1,  
        action:"cancel",        // add isreissues = 1
      reissuesquery:bookingId// or provide your reissuesquery value here
    };
  
    response = await axios.post(`${apiUrl}/visa/bookings`, data, {
      withCredentials: true,
    });
        toast.success("Booking cancelled successfully!");
        const returnPath = sessionStorage.getItem('returnToLocation') || '/';
        navigate(returnPath);
      }
      return; // Exit if cancellation was not confirmed
    }
  else if (action === "reissue") {
    // Define form data with the two properties
    const data = {
      ...formData,           // existing formData properties
      isreissues: 1,  
        action:"reissue",        // add isreissues = 1
      reissuesquery:bookingId// or provide your reissuesquery value here
    };
  
    response = await axios.post(`${apiUrl}/visa/bookings`, data, {
      withCredentials: true,
    });
  }
  

     else  if ((isEditing && bookingId) || action === 'reissue' || action === 'cancel') {
        // Update existing booking
        response = await axios.put(`${apiUrl}/visa/bookings/${bookingId}`, formData, {
          withCredentials: true
        });
        toast.success('Visa booking updated successfully!');
          //navigate(-1);
        // Navigate back to previous page
        const returnPath = sessionStorage.getItem('returnToLocation') || '/';
        navigate(returnPath);
        return;
      } else {
        // Create new booking
        response = await axios.post(`${apiUrl}/visa/bookings`, formData, {
          withCredentials: true
        });
        toast.success('Visa booking created successfully!');
      }

      if (response.data.success) {
        // Reset form fields
        setCountries([]);
        setVisaType('');
        setTravelDate(null);
        setAdults(1);
        setChildren(0);
        setInfants(0);
        setChildrenAges('');
        setMobileNumber('');
        setVisaStatus('');
        setRemarks('');
        setCustomerName('');
      }
    } catch (error) {
      console.error('Error submitting visa booking:', error);
      // Show validation errors if any
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors
          .map(err => err.msg)
          .join('\n');
          toast.error(`Validation errors:\n${errorMessages}`);
      } else {
        toast.error('Failed to book visa. Please try again.');
      }
    }
  };
  
  const handleCancel = () => {
    // Check if we came from another page (like MyQuery)
    const returnPath = sessionStorage.getItem('returnToLocation');
    
    if (isEditing || action === 'cancel' || action === 'reissue') {
      // If we have a return path, navigate back to it
      navigate(returnPath);
    }else{
      setCountries([]);
        setVisaType('');
        setTravelDate(null);
        setAdults(1);
        setChildren(0);
        setInfants(0);
        setChildrenAges('');
        setMobileNumber('');
        setVisaStatus('');
        setBookingStatus('Pending');
        setRemarks('');
        setCustomerName('');
    }
  }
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
   const [open, setOpen] = useState(false);
  return (
    <Container sx={{ p: 3,  mx: 'auto'}}>
 <Paper elevation={3} sx={{ pl: 4, pr: 4 ,pb:4,pt:1}}>
        <Box sx={{display: 'flex', gap:2}}>
         <Typography variant="h6" gutterBottom>
                 Visa Booking Form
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
              <VisaQueryModal
               open={open}
               onClose={() => setOpen(false)}
              reissues={reissues}
              apiUrl={apiUrl}

              />
        <Grid container spacing={2}sx={{ mb: 4 }}>
            {/* Mobile Number */}
            <Grid item xs={6}>
          <TextField
              fullWidth
              label="Mobile Number"
              placeholder="90000 80000"
               disabled={isEditing || action === 'cancel' || action === 'reissue'} // Disable input when in editing mode
             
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
        <Grid item xs={6}>
            <TextField
              fullWidth
              label="Name"
              placeholder="Enter Customer name"
              InputProps={{
                readOnly: isEditing, // Make readonly when in editing mode
              }}
              value={customername}
              onChange={(e) => setCustomerName(e.target.value)}
              disabled={isEditing || action === 'cancel' || action === 'reissue'} // Disable input when in editing mode
            />
          </Grid>   
          
                 </Grid>
          <Grid container spacing={3}>
            {/* Countries Selection */}
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="countries-label">Select Countries (Hold Ctrl or Cmd for multiple)</InputLabel>
                <Select
                  labelId="countries-label"
                   disabled={action === 'cancel' }// Disable when editing
                  multiple
                  value={countries}
                  onChange={handleCountryChange}
                  input={<OutlinedInput label="Select Countries (Hold Ctrl or Cmd for multiple)" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} />
                      ))}
                    </Box>
                  )}
                >
                  {countryOptions.length > 0 ? (
                    countryOptions.map((country) => (
                      <MenuItem key={country.Id} value={country.country}>
                        {country.country}
                      </MenuItem>
                    ))
                  ) : (
                    // Fallback to static data
                    fallbackCountryOptions.map((country) => (
                      <MenuItem key={country} value={country}>
                        {country}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Grid>

            {/* Visa Type */}
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel id="visa-type-label">Type of Visa</InputLabel>
                <Select
                   disabled={action === 'cancel' } // Disable when editing
                  labelId="visa-type-label"
                  value={visaType}
                  onChange={(e) => setVisaType(e.target.value)}
                  label="Type of Visa"
                >
                  {visaTypeOptions.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* Travel Date */}
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
              disabled={action === 'cancel' } // Disable when editing
                  label="Travel Date"
                  value={travelDate}
                  onChange={(newValue) => setTravelDate(newValue)}
                   format="DD-MM-YYYY"
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>

            {/* Number of Travelers */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" gutterBottom>
                Number of Travelers
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    label="Adults"
                    type="number"
                    fullWidth
                  disabled={action === 'cancel' } // Disable when editing
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, parseInt(e.target.value) || 0))}
                    InputProps={{ inputProps: { min: 1 } }}
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Children"
                    type="number"
                    fullWidth
                 disabled={action === 'cancel' }// Disable when editing
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, parseInt(e.target.value) || 0))}
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    label="Infants"
                    type="number"
                    fullWidth
                    disabled={action === 'cancel'} // Disable when editing
                    value={infants}
                    onChange={(e) => setInfants(Math.max(0, parseInt(e.target.value) || 0))}
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Age of Children */}
            {/* <Grid item xs={12} md={12}>
              <TextField
                label="Age of Children (comma-separated)"
                fullWidth
                value={childrenAges}
                onChange={(e) => setChildrenAges(e.target.value)}
                placeholder="e.g. 4, 7, 12"
               
              />
            </Grid> */}


            {/* Visa Status */}
            { isEditing && (
    <Grid item xs={12}>  {action !== 'cancel' && action !== 'reissue' && (
    <FormControl fullWidth>
      <InputLabel id="visa-status-label">Visa Status</InputLabel>
      <Select 

      disabled={action === 'cancel' } // Disable when editing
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
// Fallback to hardcoded values if API fails
[
  <MenuItem key="pending" value="Pending">Pending</MenuItem>,
  <MenuItem key="inprogress" value="InProgress">InProgress</MenuItem>,
  <MenuItem key="completed" value="Completed">Completed</MenuItem>
]
)}
</Select>
    </FormControl> )}
  </Grid>
            )

            }
             {bookingStatus === "APPROVED" && (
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
  <Grid item xs={12} md={6} mt={2}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  disabled={action === 'cancel' } // Disable when editing
                  label="Updated Travel Date"
                  value={travelDate}
                  onChange={(newValue) => setTravelDate(newValue)}
                   format="DD-MM-YYYY"
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>)} */}
                       </>
                    
                        
                      )}
        

            {/* Remarks */}
            <Grid item xs={12}>
              <TextField
                label="Remarks"
                multiline
                rows={4}
                fullWidth
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Any additional information or instructions..."
              />
            </Grid>

            {/* Submit Button */}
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
         : action === 'cancel' && bookingStatus?.toLowerCase() === 'approved'
           ? 'Cancel Completed Booking'
           : isEditing
             ? 'Update Booking'
             : 'Book Flight'
     }
   </Button>
  </Grid>
</Grid>
          </Grid>

      </Paper>
    </Container>
  );
}

export default VisaPocess;