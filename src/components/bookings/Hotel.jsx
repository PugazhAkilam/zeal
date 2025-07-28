import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Grid,
  TextField,
  Container,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton
} from '@mui/material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import DeleteIcon from '@mui/icons-material/Delete';
import dayjs from 'dayjs';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { getLocationsByBookingType, getStatusesByBookingType } from '../../service/status';
const apiUrl=import.meta.env.VITE_API_URL;

const Hotel = () => {
   const location = useLocation();
    const navigate = useNavigate();
     const [isEditing, setIsEditing] = useState(false);
  // Form state
  const [mobileNumber, setMobileNumber] = useState('');
  const [name, setName] = useState('');
  const [bookingPackageType, setBookingPackageType] = useState('Hotel');
  const [cityOptions, setCityOptions] = useState([]);  // Initialize with empty array
   const [selectedCity, setSelectedCity] = useState('');
   const [bookingType, setBookingType] = useState('Domestic');
     const [selectedCountry, setSelectedCountry] = useState('');
     const [statusOptions, setStatusOptions] = useState([]);
  // City options based on booking type
  const domesticCityOptions = ['Chennai', 'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad'];
  const internationalCityOptions = ['Dubai', 'Singapore', 'Bangkok', 'Paris', 'New York'];
  const [domesticCities, setDomesticCities] = useState([]);
    const [budgetRange, setBudgetRange] = useState('');
  const [mealPlan, setMealPlan] = useState('EP');
  const [remarks, setRemarks] = useState('');
const [bookingStatus, setBookingStatus] = useState('Pending');
const  [pnrCode,setPNRCode]=useState('');
  // Dynamically select city options based on booking type
  //const cityOptions = bookingType === 'Domestic' ? domesticCityOptions : internationalCityOptions;
   const [loading, setLoading] = useState(false);
  // Change to include travel dates and rooms for each city
  const [cities, setCities] = useState([{ 
    city: 'Chennai',
    travelFrom: null,
    travelTo: null,
    rooms: [{
      adults: 2,
      cwb: 0,  // Child With Bed
      cnb: 0,  // Child No Bed
      infants: 0
    }]
  }]);

    useEffect(() => {
      const fetchStatusOptions = async () => {
        try {
          const response = await getStatusesByBookingType(3);
          if (response.success && response.data) {
            setStatusOptions(response.data);
            setBookingStatus(response.data[0].Stat_Desc);
            console.log('Fetched status options:', response.data);
            
          }
        } catch (error) {
          console.error('Error fetching status options:', error);
          toast.error('Failed to load booking status options');
        }
      };
      
      fetchStatusOptions();
    }, []);
    console.log("cityOptions",cityOptions);
    
   const fetchCustomerByMobile = async (mobile) => {
    console.log('Fetching customer by mobile:', mobile);
    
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
        setName(response.data.customer.user_Name || '');
      }
      if(response.data.success===false){
        toast.info(response.data.message);
        setName('');
      }
    } catch (error) {
      console.error('Error fetching customer details:', error);
      // Don't show error to user, just silently fail
      // This allows manual entry if lookup fails
    }
  };

    const fetchDomesticCities = async () => {
      setLoading(true);
      try {
        const locationData = {
          category: 'Hotel',
          tripType: 'Domestic'
        };
        const response = await getLocationsByBookingType(locationData);
        if (response.success && response.data) {
          const cities = response.data.map(item => item.city);
          setDomesticCities(cities);
          if (cities.length > 0 && bookingType === 'Domestic') {
            setCityOptions(cities);
            setSelectedCity(cities[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching domestic cities:', error);
      } finally {
        setLoading(false);
      }
    };
    useEffect(() => {
      fetchDomesticCities();
     // fetchInternationalData();
    }, []);

  // Handle adding a new city
  const addCity = () => {
    setCities([...cities, { 
      city: cityOptions[0],
      travelFrom: null,
      travelTo: null,
      rooms: [{
        adults: 2,
        cwb: 0,
        cnb: 0,
        infants: 0
      }]
    }]);
  };

  // Handle city change
  const handleCityChange = (cityIndex, value) => {
    const updatedCities = [...cities];
    updatedCities[cityIndex].city = value;
    setCities(updatedCities);
  };

  // Handle removing a city
  const removeCity = (cityIndex) => {
    if (cities.length > 1) {
      const updatedCities = [...cities];
      updatedCities.splice(cityIndex, 1);
      setCities(updatedCities);
    }
  };

  // Handle date changes
  const handleDateChange = (cityIndex, field, newValue) => {
    const updatedCities = [...cities];
    updatedCities[cityIndex][field] = newValue;
    setCities(updatedCities);
  };

  // Handle adding a new room to a city
  const addRoom = (cityIndex) => {
    const updatedCities = [...cities];
    updatedCities[cityIndex].rooms.push({
      adults: 1,
      cwb: 0,
      cnb: 0,
      infants: 0
    });
    setCities(updatedCities);
  };

  // Handle guest changes in rooms
  const handleGuestChange = (cityIndex, roomIndex, field, value) => {
    const updatedCities = [...cities];
    updatedCities[cityIndex].rooms[roomIndex][field] = parseInt(value);
    setCities(updatedCities);
  };

  // Calculate total passengers for a city
  const getTotalPassengers = (cityIndex) => {
    return cities[cityIndex].rooms.reduce((total, room) => {
      return total + room.adults + room.cwb + room.cnb + room.infants;
    }, 0);
  };

  // Calculate total passengers across all cities
  const getTotalAllPassengers = () => {
    return cities.reduce((total, city) => {
      return total + city.rooms.reduce((roomTotal, room) => {
        return roomTotal + room.adults + room.cwb + room.cnb + room.infants;
      }, 0);
    }, 0);
  };

  // Handle form submission
  const handleSubmit = () => {
    const formData = {
      mobileNumber,
      name,
      bookingPackageType,
      bookingType,
      cities: cities.map(city => ({
        city: city.city,
        travelFrom: city.travelFrom ? city.travelFrom.format('YYYY-MM-DD') : null,
        travelTo: city.travelTo ? city.travelTo.format('YYYY-MM-DD') : null,
        rooms: city.rooms
      })),
      budgetRange,
      mealPlan,
      remarks
    };
    
    console.log('Form submitted:', formData);
    // Here you would typically send the data to your backend
  };

  // Handle form cancellation
  const handleCancel = () => {
    // Reset form or navigate away
    console.log('Form cancelled');
  };

  return (
    <Container sx={{ p: 3, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          Hotel Booking Form
        </Typography>

        {/* Mobile and Name */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Mobile Number"
              placeholder="Enter mobile number"
              margin="normal"
              value={mobileNumber}
              onChange={(e) =>{

                 setMobileNumber(e.target.value)
                   if (e.target.value.length === 10) {
                  // Fetch customer details by mobile number
                  fetchCustomerByMobile(e.target.value);
                   }
              } }
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Name"
              placeholder="Enter name"
              margin="normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Grid>
        </Grid>

        {/* Booking Package Type and Booking Type */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Booking Package Type</InputLabel>
              <Select
                value={bookingPackageType}
                onChange={(e) => setBookingPackageType(e.target.value)}
                label="Booking Package Type"
              >
                <MenuItem value="Hotel">Hotel</MenuItem>
                <MenuItem value="Package">Package</MenuItem>
              </Select>
            </FormControl>
          </Grid>
           <Grid item xs={12} sm={6}>
                      <FormControl fullWidth margin="normal">
                        <InputLabel >Booking Type</InputLabel>
                        <Select
                          value={bookingType}
                          onChange={(e) => {
                            setBookingType(e.target.value);
                            if (e.target.value === 'Domestic') {
                              setSelectedCountry('');
                              setCityOptions([]); // Fix: Set to empty array instead of empty string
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

        {/* Multiple Cities with their own travel dates and rooms */}
        {cities.map((cityObj, cityIndex) => (
          <Box key={cityIndex} sx={{ mb: 4, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={10}>
                <FormControl fullWidth margin="normal">
                  <InputLabel>City {cityIndex + 1}</InputLabel>
                   <Select
                         value={selectedCity}
                         onChange={(e) => setSelectedCity(e.target.value)}
                         label="City"
                         disabled={bookingType === 'International' && !selectedCountry}
                       >
                         {cityOptions.map((city) => (
                           <MenuItem key={city} value={city}>{city}</MenuItem>
                         ))}
                       </Select>
                </FormControl>
              </Grid>
              <Grid item xs={2} sx={{ mt: 2 }}>
                {cityIndex > 0 && (
                  <IconButton color="error" onClick={() => removeCity(cityIndex)}>
                    <DeleteIcon />
                  </IconButton>
                )}
              </Grid>
            </Grid>

            {/* Travel Dates for this city */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <DatePicker
                    label="Travel From"
                    value={cityObj.travelFrom}
                    onChange={(newValue) => handleDateChange(cityIndex, 'travelFrom', newValue)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        margin: 'normal',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <DatePicker
                    label="Travel To"
                    value={cityObj.travelTo}
                    onChange={(newValue) => handleDateChange(cityIndex, 'travelTo', newValue)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        margin: 'normal',
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </LocalizationProvider>

            {/* Number of Guests for this city */}
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
              Number of Guests - City {cityIndex + 1}
            </Typography>
            
            {cityObj.rooms.map((room, roomIndex) => (
              <Box key={roomIndex} sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Room {roomIndex + 1}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={3}>
                    <FormControl fullWidth>
                      <InputLabel>Adults</InputLabel>
                      <Select
                        value={room.adults}
                        label="Adults"
                        onChange={(e) => handleGuestChange(cityIndex, roomIndex, 'adults', e.target.value)}
                      >
                        {[...Array(10)].map((_, i) => (
                          <MenuItem key={i} value={i + 1}>{i + 1}</MenuItem>
                        ))}
                      </Select>
                      <Typography variant="caption" color="textSecondary">
                        + 12 yrs
                      </Typography>
                    </FormControl>
                  </Grid>
                  <Grid item xs={3}>
                    <FormControl fullWidth>
                      <InputLabel>CWB</InputLabel>
                      <Select
                        value={room.cwb}
                        label="CWB"
                        onChange={(e) => handleGuestChange(cityIndex, roomIndex, 'cwb', e.target.value)}
                      >
                        {[...Array(11)].map((_, i) => (
                          <MenuItem key={i} value={i}>{i}</MenuItem>
                        ))}
                      </Select>
                      <Typography variant="caption" color="textSecondary">
                        {'< 12 yrs'}
                      </Typography>
                    </FormControl>
                  </Grid>
                  <Grid item xs={3}>
                    <FormControl fullWidth>
                      <InputLabel>CNB</InputLabel>
                      <Select
                        value={room.cnb}
                        label="CNB"
                        onChange={(e) => handleGuestChange(cityIndex, roomIndex, 'cnb', e.target.value)}
                      >
                        {[...Array(11)].map((_, i) => (
                          <MenuItem key={i} value={i}>{i}</MenuItem>
                        ))}
                      </Select>
                      <Typography variant="caption" color="textSecondary">
                        {'< 12 yrs'}
                      </Typography>
                    </FormControl>
                  </Grid>
                  <Grid item xs={3}>
                    <FormControl fullWidth>
                      <InputLabel>Infants</InputLabel>
                      <Select
                        value={room.infants}
                        label="Infants"
                        onChange={(e) => handleGuestChange(cityIndex, roomIndex, 'infants', e.target.value)}
                      >
                        {[...Array(11)].map((_, i) => (
                          <MenuItem key={i} value={i}>{i}</MenuItem>
                        ))}
                      </Select>
                      <Typography variant="caption" color="textSecondary">
                        {'< 2 yrs'}
                      </Typography>
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>
            ))}

            <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', mt: 2, mb: 1 }}>
              <Button
                variant="outlined"
                onClick={() => addRoom(cityIndex)}
                startIcon={<AddIcon />}
                sx={{ mr: 2 }}
                size="small"
              >
                ADD ANOTHER ROOM
              </Button>
              <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ mr: 1 }} />
                Total Passengers for City {cityIndex + 1}: {getTotalPassengers(cityIndex)}
              </Typography>
            </Box>
          </Box>
        ))}

        {/* Add City Button */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 1, mb: 2 }}>
          <Button
            variant="outlined"
            onClick={addCity}
            startIcon={<AddIcon />}
            size="small"
          >
            ADD ANOTHER CITY
          </Button>
          <Typography variant="subtitle1" sx={{ ml: 2, display: 'flex', alignItems: 'center' }}>
            <PersonIcon sx={{ mr: 1 }} />
            Total Passengers Across All Cities: {getTotalAllPassengers()}
          </Typography>
        </Box>

        {/* Budget and Meal Plan */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Budget Range"
              placeholder="Enter budget range"
              margin="normal"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
            />
          </Grid>
         <Grid item xs={12} sm={6}>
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

        
        </Grid>
<Grid container spacing={2}>
  <Grid item xs={6}>
    <FormControl fullWidth margin="normal">
      <InputLabel>Booking Status</InputLabel>
      <Select
        value={bookingStatus}
        onChange={(e) => setBookingStatus(e.target.value)}
        label="Booking Status"
      >
        <MenuItem value="Pending">Pending</MenuItem>
        <MenuItem value="Progress">In Progress</MenuItem>
        <MenuItem value="Completed">Completed</MenuItem>
      </Select>
    </FormControl>
  </Grid>

     {bookingStatus === "Completed" && (
   <Grid item xs={6}>
                <TextField
                  fullWidth
                  name="pnrCode"
                  label="PNR CODE"
                  placeholder="Enter PCN Code"
                  margin="normal"
                  value={pnrCode || ""}
                  onChange={(e) => setPNRCode(e.target.value)}
                  required
                />
              </Grid>  )}
</Grid>  
       
   {cities.map((cityObj, cityIndex) => (
<> 
 {bookingStatus === "Completed" && (
  <> 
  <Grid container spacing={2} key={cityIndex}>
   <Typography variant="subtitle1" sx={{ mt: 2, mb: 1,ml:3}}>
    Travel Dates for City {cityIndex + 1} </Typography>
    </Grid>
 <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <DatePicker
                    label="Check In Date"
                    value={cityObj.travelFrom}
                    onChange={(newValue) => handleDateChange(cityIndex, 'travelFrom', newValue)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        margin: 'normal',
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <DatePicker
                    label="Check Out Date"
                    value={cityObj.travelTo}
                    onChange={(newValue) => handleDateChange(cityIndex, 'travelTo', newValue)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        margin: 'normal',
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </LocalizationProvider>  </> )}
</>
     ))}
        {/* Remarks */}
        <TextField
          fullWidth
          label="Remarks"
          placeholder="Enter any additional information"
          margin="normal"
          multiline
          rows={4}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />

        {/* Buttons */}
        <Grid container spacing={2} sx={{ mt: 2, justifyContent: 'center' }}>
          <Grid item>
            <Button variant="contained" color="error" onClick={handleCancel}>
              CANCEL
            </Button>
          </Grid>
          <Grid item>
            <Button variant="contained" color="success" onClick={handleSubmit}>
              BOOK HOTEL
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Hotel;