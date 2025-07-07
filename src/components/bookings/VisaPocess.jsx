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



  const [statusOptions, setStatusOptions] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  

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
          setBookingStatus(response.data[0].Stat_Desc);
        }
      } catch (error) {
        console.error('Error fetching status options:', error);
        toast.error('Failed to load booking status options');
      }
    };
    
    fetchStatusOptions();
  }, []);

  const handleCountryChange = (event) => {
    const { target: { value } } = event;
    setCountries(typeof value === 'string' ? value.split(',') : value);
  };
  // ... existing code ...
  
  // Check if we're in edit mode and populate form fields
  useEffect(() => {
    if (location.state && location.state.bookingData && location.state.isEditing) {
      const bookingData = location.state.bookingData;
      setIsEditing(true);
      setBookingId(bookingData.BookingId || bookingData.visa_id);
       
      console.log("bookingData",bookingData);
      console.log("edit",isEditing);
      
        
      // Set form fields based on booking data
      if (bookingData.Countries || bookingData.countries) {
        const countriesArray = (bookingData.Countries || bookingData.countries || '').split(', ');
        setCountries(countriesArray.filter(country => country.trim() !== ''));
      }
      
      setVisaType(bookingData.VisaType || bookingData.visa_type || '');
      
      // Handle travel date with dayjs
      if (bookingData.TravelDate || bookingData.travel_date||bookingData.DepartureDate) {
        setTravelDate(dayjs(bookingData.TravelDate || bookingData.travel_date));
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
    }
  }, [location]);
   
  const handleSubmit = async (event) => {
    if (event) event.preventDefault();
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
  
      remarks,
      customer_name: customername
    };

    try {
      let response;
      
      if (isEditing && bookingId) {
        // Update existing booking
        response = await axios.put(`${apiUrl}/visa/bookings/${bookingId}`, formData, {
          withCredentials: true
        });
        toast.success('Visa booking updated successfully!');
        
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
    
    if (isEditing) {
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
  return (
    <Container sx={{ p: 3,  mx: 'auto'}}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
          Visa Processing Form
        </Typography>
        <Grid container spacing={2}sx={{ mb: 4 }}>
            {/* Mobile Number */}
            <Grid item xs={6}>
          <TextField
              fullWidth
              label="Mobile Number"
              placeholder="90000 80000"
              InputProps={{
                readOnly: isEditing, // Make readonly when in editing mode
              }}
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
                  label="Travel Date"
                  value={travelDate}
                  onChange={(newValue) => setTravelDate(newValue)}
                  format="MM/DD/YYYY"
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
                    value={infants}
                    onChange={(e) => setInfants(Math.max(0, parseInt(e.target.value) || 0))}
                    InputProps={{ inputProps: { min: 0 } }}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Age of Children */}
            <Grid item xs={12} md={6}>
              <TextField
                label="Age of Children (comma-separated)"
                fullWidth
                value={childrenAges}
                onChange={(e) => setChildrenAges(e.target.value)}
                placeholder="e.g. 4, 7, 12"
               
              />
            </Grid>


            {/* Visa Status */}
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="visa-status-label">Visa Status</InputLabel>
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
          // Fallback to hardcoded values if API fails
          [
            <MenuItem key="pending" value="Pending">Pending</MenuItem>,
            <MenuItem key="inprogress" value="InProgress">InProgress</MenuItem>,
            <MenuItem key="completed" value="Completed">Completed</MenuItem>
          ]
        )}
      </Select>
              </FormControl>
            </Grid>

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
    <Button variant="contained" color="error" onClick={handleCancel}>
      Cancel
    </Button>
  </Grid>
  <Grid item>
    <Button variant="contained" color="success" onClick={handleSubmit}>
      {isEditing ? 'Update Visa Booking' : 'Book Visa'}
    </Button>
  </Grid>
</Grid>
          </Grid>

      </Paper>
    </Container>
  );
}

export default VisaPocess;