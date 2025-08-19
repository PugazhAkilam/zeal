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
import Swal from 'sweetalert2';
import HotelOldQueryModal from './Modal/HotelOldQueryModal';
const apiUrl = import.meta.env.VITE_API_URL;

const Hotel = () => {
  const location = useLocation();
  const navigate = useNavigate();
  //const [isEditing, setIsEditing] = useState(false);
  const { bookingData, isEditing,action } = location.state || { bookingData: null, isEditing: false,action:"pick" };
  console.log('Location state:', location.state);
  
   console.log("action",action,"isEding",isEditing);
   
  // Form state
  const [mobileNumber, setMobileNumber] = useState('');
  const [name, setName] = useState('');
  const [bookingPackageType, setBookingPackageType] = useState('Hotel');
  const [domesticCities, setDomesticCities] = useState([]);
  const [internationalData, setInternationalData] = useState({});
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusOptions, setStatusOptions] = useState([]);
  const [budgetRange, setBudgetRange] = useState('');
  const [mealPlan, setMealPlan] = useState('EP');
  const [remarks, setRemarks] = useState('');
  const [bookingStatus, setBookingStatus] = useState('Pending');
  const [pnrCode, setPNRCode] = useState('');
  const [isApiTriggered, setIsApiTriggered] = useState(false);
  const [reissues,setReissues] = useState('');

  console.log(reissues,"reissues");
  
  // Cities state with per-city booking type and country
  const [cities, setCities] = useState([{
    city: '',
    bookingType: 'Domestic',
    country: '',
    travelFrom: null,
    travelTo: null,
    rooms: [{
      adults: 2,
      cwb: 0,
      cnb: 0,
      infants: 0
    }]
  }]);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch status options
        const statusResponse = await getStatusesByBookingType(3);
        if (statusResponse.success) {
          setStatusOptions(statusResponse.data);
          setBookingStatus(statusResponse.data[0]?.Stat_Desc || 'Pending');
        }

        // Fetch domestic cities
        const domesticResponse = await getLocationsByBookingType({
          category: 'Hotel',
          tripType: 'Domestic'
        });
        if (domesticResponse.success) {
          const cities = domesticResponse.data.map(item => item.city);
          setDomesticCities(cities);
          // Initialize first city with domestic options
          if (cities.length > 0) {
            setCities(prev => prev.map((city, i) => 
              i === 0 ? { ...city, city: cities[0] } : city
            ));
          }
        }

        // Fetch international data
        const internationalResponse = await getLocationsByBookingType({
          category: 'Hotel',
          tripType: 'International'
        });
        if (internationalResponse.success) {
          const countryMap = {};
          const countryList = [];
          
          internationalResponse.data.forEach(item => {
            if (!countryMap[item.country]) {
              countryMap[item.country] = [];
              countryList.push(item.country);
            }
            if (item.city) {
              countryMap[item.country].push(item.city);
            }
          });

          setInternationalData(countryMap);
          setCountries(countryList);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load required data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch and populate booking data when bookingData.BookingId is available
  useEffect(() => {
    const fetchBookingData = async () => {
      if (bookingData?.BookingId && !isApiTriggered) {
        try {
          setLoading(true);
          const response = await axios.get(`${apiUrl}/hotel-booking2/${bookingData.BookingId}`,{
            withCredentials: true,
          });
          const data = response.data;
          
          console.log('Fetched booking data:', data);
            console.log("packagetype",data.PackageType);
            
          // Populate form fields
          setMobileNumber(data.mobileNumber || '');
          setBookingPackageType(data.BookingType || 'Hotel');
          setName(data.CustomerName || data.bookingname || '');
          setBudgetRange(data.BudgetRange || '');
          setMealPlan(data.MealPlan || 'EP');
          setRemarks(data.Remarks || '');
          setBookingStatus(data.BookingStatus || 'Pending');
          setPNRCode(data.cnfCode || '');
          setReissues(data.reissues || '');
          // Populate cities data
          if (data.cities && data.cities.length > 0) {
            const formattedCities = data.cities.map(city => ({
              city: city.city || '',
              bookingType: city.booking_type || 'Domestic',
              country: city.country || '',
              travelFrom: city.TravelFrom ? dayjs(city.TravelFrom) : null,
              travelTo: city.TravelTo ? dayjs(city.TravelTo) : null,
              rooms: city.rooms?.map(room => ({
                adults: room.Adults || 2,
                cwb: room.CWB || 0,
                cnb: room.CNB || 0,
                infants: room.Infants || 0
              })) || [{
                adults: 2,
                cwb: 0,
                cnb: 0,
                infants: 0
              }]
            }));
            setCities(formattedCities);
          }
          
          setIsApiTriggered(true);
          toast.success('Booking data loaded successfully');
        } catch (error) {
          console.error('Error fetching booking data:', error);
          toast.error('Failed to load booking data');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchBookingData();
  }, [bookingData, isApiTriggered, apiUrl]);

  // Handle customer lookup by mobile
  const fetchCustomerByMobile = async (mobile) => {
    try {
      if (mobile.length !== 10) return;
      const response = await axios.get(`${apiUrl}/check-customer`, {
        params: { mobileNumber: mobile },
        withCredentials: true
      });

      if (response.data.success && response.data.customer) {
        setName(response.data.customer.user_Name || '');
      } else if (response.data.success === false) {
        toast.info(response.data.message);
        setName('');
      }
    } catch (error) {
      console.error('Error fetching customer:', error);
    }
  };

  // Handle booking type change for a specific city
  const handleBookingTypeChange = (cityIndex, value) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex].bookingType = value;
      
      if (value === 'Domestic') {
        // Reset to domestic city
        updatedCities[cityIndex].country = '';
        updatedCities[cityIndex].city = domesticCities.length > 0 ? domesticCities[0] : '';
      } else {
        // Set to first international country and city
        updatedCities[cityIndex].country = countries.length > 0 ? countries[0] : '';
        const citiesForCountry = internationalData[countries[0]] || [];
        updatedCities[cityIndex].city = citiesForCountry.length > 0 ? citiesForCountry[0] : '';
      }
      
      return updatedCities;
    });
  };
  console.log("bookingStatus", bookingStatus);
  
  // Handle country change for a specific city
  const handleCountryChange = (cityIndex, value) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex].country = value;
      
      // Update city to first city in selected country
      const citiesForCountry = internationalData[value] || [];
      updatedCities[cityIndex].city = citiesForCountry.length > 0 ? citiesForCountry[0] : '';
      
      return updatedCities;
    });
  };

  // Handle city change for a specific city
  const handleCityChange = (cityIndex, value) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex].city = value;
      return updatedCities;
    });
  };

  // Add a new city with default values
  const addCity = () => {
    setCities(prevCities => [
      ...prevCities,
      {
        city: domesticCities.length > 0 ? domesticCities[0] : '',
        bookingType: 'Domestic',
        country: '',
        travelFrom: null,
        travelTo: null,
        rooms: [{ adults: 2, cwb: 0, cnb: 0, infants: 0 }]
      }
    ]);
  };

  // Remove a city
  const removeCity = (cityIndex) => {
    if (cities.length > 1) {
      setCities(prevCities => prevCities.filter((_, index) => index !== cityIndex));
    }
  };

  // Handle date changes
  const handleDateChange = (cityIndex, field, newValue) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex][field] = newValue;
      return updatedCities;
    });
  };

  // Add a room to a city
  const addRoom = (cityIndex) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex].rooms.push({
        adults: 1,
        cwb: 0,
        cnb: 0,
        infants: 0
      });
      return updatedCities;
    });
  };

  // Handle guest changes in rooms
  const handleGuestChange = (cityIndex, roomIndex, field, value) => {
    setCities(prevCities => {
      const updatedCities = [...prevCities];
      updatedCities[cityIndex].rooms[roomIndex][field] = parseInt(value) || 0;
      return updatedCities;
    });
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
  const handleSubmit = async () => {

    
  let isValid = true;

  // Validate Mobile Number
  if (!mobileNumber.trim()) {
    alert("Please enter the Mobile Number");
    isValid = false;
  }

  // Validate Customer Name
  if (!name.trim()) {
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
    const payload = {
      mobileNumber,
      name,
      bookingPackageType,
      cities: cities.map(city => ({
        bookingType: city.bookingType,
        country: city.bookingType === 'International' ? city.country : 'India',
        city: city.city,
        travelFrom: city.travelFrom ? city.travelFrom.format('YYYY-MM-DD') : null,
        travelTo: city.travelTo ? city.travelTo.format('YYYY-MM-DD') : null,
        rooms: city.rooms
      })),
      budgetRange,
      mealPlan,
      bookingStatus,
      pnrCode: bookingStatus === 'CONFIRMED' ? pnrCode : null,
      remarks
    };
  console.log("bokinm",payload.bookingPackageType);
  
    let response;
    if (action === "cancel" && bookingData?.BookingId) {
  // Show confirmation dialog
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: "You want to cancel this hotel booking?",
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
      response = await axios.put(`${apiUrl}/status/bookingcancel/${bookingData.BookingId||bookingData.id}`, {
        bookingStatus: "BookingCancelled",
        table: "HotelBookings",
        remarks: payload.remarks,
      },{
        withCredentials: true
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
} else if (action === "reissue") {
  // Define form data with the two properties
  const data = {
    ...payload,           // existing formData properties
    isreissues: 1,  
      action:"reissue",        // add isreissues = 1
    reissuesquery:bookingData.BookingId  || bookingData.id// or provide your reissuesquery value here
  };

  response = await axios.post(`${apiUrl}/hotel-booking2`, data, {
    withCredentials: true,
  });
}
else if (isEditing && bookingData?.BookingId) {
  // 👉 Update existing booking
  payload.bookingId = bookingData.BookingId;
  response= await axios.put(
    `${apiUrl}/hotel-booking2/${bookingData.BookingId}`,
    payload,{
      withCredentials: true
    }
  );
  toast.success("Booking updated successfully!");
}
else {
  // 👉 Create new booking
  response= await axios.post(
    `${apiUrl}/hotel-booking2`,
    payload,{
      withCredentials: true
    }
  );
  toast.success("Booking submitted successfully!");
}


    console.log('Booking response:', response.data);
    
    // Navigate back after successful submission
    setTimeout(() => {
      navigate(-1);
    }, 1500);
  } catch (error) {
    console.error('Booking submission error:', error);
    toast.error(isEditing ? 'Failed to update booking' : 'Failed to submit booking');
  }
};

  // Handle form cancellation
  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };
 const [open, setOpen] = useState(false);
   const [oldQuery, setOldQuery] = useState(null);
  useEffect(() => {
    if (reissues) {
      axios
        .get(`${apiUrl}/hotel-booking2/${reissues}`,{
          withCredentials: true
        })
        .then((res) => setOldQuery(res.data))
        .catch((err) => console.error("Error fetching old query:", err));
    }
  }, [reissues, apiUrl]);
  return (
    <Container sx={{ p: 3, mx: 'auto' }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{display: 'flex', gap:2}}>
 <Typography variant="h6" gutterBottom>
          Hotel Booking Form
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
       
   <HotelOldQueryModal open={open} onClose={() => setOpen(false)} data={oldQuery} />
        {/* Customer Information */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
             disabled={isEditing || action === "reissue" || action === "cancel"}
              fullWidth
              label="Mobile Number"
              placeholder="Enter mobile number"
              margin="normal"
              value={mobileNumber}
              onChange={(e) => {
                setMobileNumber(e.target.value);
                if (e.target.value.length === 10) {
                  fetchCustomerByMobile(e.target.value);
                }
              }}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
             disabled={isEditing || action === "reissue" || action === "cancel"}
              fullWidth
              label="Name"
              placeholder="Enter name"
              margin="normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Grid>
        </Grid>

        {/* Package Type */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <FormControl fullWidth margin="normal"  disabled={isEditing || action === "cancel"}>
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
        </Grid>

        {/* Cities Section */}
        {cities.map((cityObj, cityIndex) => (
          <Box key={cityIndex} sx={{ mb: 4, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
            <Grid container spacing={2} alignItems="center">
              {/* Booking Type */}
              <Grid item xs={12} sm={cityObj.bookingType === 'International' ? 3 : 4}>
                <FormControl fullWidth margin="normal"  disabled={  action === "cancel"}>
                  <InputLabel>Booking Type</InputLabel>
                  <Select
                    value={cityObj.bookingType}
                    onChange={(e) => handleBookingTypeChange(cityIndex, e.target.value)}
                    label="Booking Type"
                  >
                    <MenuItem value="Domestic">Domestic</MenuItem>
                    <MenuItem value="International">International</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* Country (only for International) */}
              {cityObj.bookingType === 'International' && (
                <Grid item xs={12} sm={3}>
                  <FormControl fullWidth margin="normal" 
                 //</Grid>  disabled={ action === "reissue" || action === "cancel"}
                 >
                    <InputLabel>Country</InputLabel>
                    <Select
                      value={cityObj.country}
                      onChange={(e) => handleCountryChange(cityIndex, e.target.value)}
                      label="Country"
                     disabled={ action === "cancel" || loading}
                    >
                      {countries.map((country) => (
                        <MenuItem key={country} value={country}>{country}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}

              {/* City */}
              <Grid item xs={10} sm={cityObj.bookingType === 'International' ? 4 : 6}>
                <FormControl fullWidth margin="normal"  disabled={  action === "cancel"}>
                  <InputLabel>City {cityIndex + 1}</InputLabel>
                  <Select
                    value={cityObj.city}
                    onChange={(e) => handleCityChange(cityIndex, e.target.value)}
                    label={`City ${cityIndex + 1}`}
                  >
                    {cityObj.bookingType === 'Domestic' ? (
                      domesticCities.map((city) => (
                        <MenuItem key={city} value={city}>{city}</MenuItem>
                      ))
                    ) : (
                      (internationalData[cityObj.country] || []).map((city) => (
                        <MenuItem key={city} value={city}>{city}</MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              </Grid>

              {/* Delete Button */}
              <Grid item xs={2} sx={{ mt: 2 }}>
                {cityIndex > 0 && (
                  <IconButton color="error" onClick={() => removeCity(cityIndex)}
                   disabled={  action === "cancel"}
                  >
                    <DeleteIcon />
                  </IconButton>
                )}
              </Grid>
            </Grid>

            {/* Travel Dates */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <DatePicker
                   disabled={  action === "cancel"}
                    label="Travel From"
                    format="DD-MM-YYYY"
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
                   disabled={ action === "cancel"}
                    label="Travel To"
                    format="DD-MM-YYYY"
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

            {/* Room Configuration */}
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
                    <FormControl fullWidth  disabled={ action === "cancel"}>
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
                    <FormControl fullWidth  disabled={  action === "cancel"}>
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
                    <FormControl fullWidth  disabled={  action === "cancel"}>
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
                    <FormControl fullWidth  disabled={  action === "cancel"}>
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
               disabled={  action === "cancel"}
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

        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 1, mb: 2 }}>
          <Button
           disabled={  action === "cancel"}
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

        {/* Additional Options */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
             disabled={  action === "cancel"}
              fullWidth
              label="Budget Range"
              placeholder="Enter budget range"
              margin="normal"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth margin="normal"
             disabled={  action === "cancel"}>

              <InputLabel>Meal Plan</InputLabel>
              <Select
                value={mealPlan}
                onChange={(e) => setMealPlan(e.target.value)}
                label="Meal Plan"
              >
                <MenuItem value="EP">EP (Room Only)</MenuItem>
                <MenuItem value="CP">CP (Breakfast)</MenuItem>
                <MenuItem value="MAP">MAP (Breakfast & Dinner)</MenuItem>
                <MenuItem value="AP">AP (All Meals)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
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

         {bookingStatus === "CONFIRMED" && (
  <>
    <Grid item xs={6}>
      <TextField
       disabled={  action === "cancel"}
        fullWidth
        label="PNR CODE"
        placeholder="Enter PNR Code"
        margin="normal"
        value={pnrCode}
        onChange={(e) => setPNRCode(e.target.value)}
      />
    </Grid>
    {/* {(action === "reissue" || action === "cancel") && (
      <>
    {cities.map((cityObj, cityIndex) => (
      <Grid item xs={12} key={cityIndex}>
        <Box sx={{ mb: 4, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Update Travel Dates for City {cityIndex + 1}
          </Typography>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  disabled={action === "cancel"}
                  label="Travel From"
                  value={cityObj.travelFrom}
                  onChange={(newValue) =>
                    handleDateChange(cityIndex, "travelFrom", newValue)
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: "normal",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  disabled={action === "cancel"}
                  label="Travel To"
                  value={cityObj.travelTo}
                  onChange={(newValue) =>
                    handleDateChange(cityIndex, "travelTo", newValue)
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      margin: "normal",
                    },
                  }}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
        </Box>
      </Grid>
    ))}
    </>
     )} */}
  </>
)}

        </Grid>
    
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

        {/* Form Actions */}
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
            : action === 'cancel' && bookingStatus?.toLowerCase() === 'confirmed'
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

export default Hotel;