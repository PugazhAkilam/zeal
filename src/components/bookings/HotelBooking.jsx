import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, TextField, Button, FormControl, InputLabel, Select, MenuItem, Paper, Container } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import { getStatusesByBookingType, getLocationsByBookingType } from '../../service/status';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
const apiUrl=import.meta.env.VITE_API_URL;

// Remove static data

function HotelBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [bookingId, setBookingId] = useState(null); 
  const [checkInDate, setCheckInDate] = useState(null);
  const [checkOutDate, setCheckOutDate] = useState(null);
  const [bookingType, setBookingType] = useState('Domestic');
  const [packageType, setPackageType] = useState('Hotel');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [cityOptions, setCityOptions] = useState([]);  // Initialize with empty array
  const [selectedCity, setSelectedCity] = useState(''); // Initialize with empty string
  const [hotelName, setHotelName] = useState('');
  const [hotelStarRating, setHotelStarRating] = useState(['5']);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [ageOfChildren, setAgeOfChildren] = useState("");
  const [budgetRange, setBudgetRange] = useState();
  const [mealPlan, setMealPlan] = useState('EP');
  const [bookingStatus, setBookingStatus] = useState('Pending');
  const [remarks, setRemarks] = useState('');
  const [selectedCities, setSelectedCities] = useState([]);
  const[EditSelectedCities,setEditSelectedCities]=useState([]);
  const[EditSelectedCountry,setEditSelectedCountry]=useState("");
  // Add new state variables for dynamic location data
  const [countries, setCountries] = useState([]);
  const [domesticCities, setDomesticCities] = useState([]);
  const [internationalData, setInternationalData] = useState({});
  const [loading, setLoading] = useState(false);
  // Add this effect to handle packageType changes
  useEffect(() => {
    if (packageType === 'TravelPackage') {
      // Initialize with the current selectedCity if it exists
      if (selectedCity) {
        setSelectedCities([selectedCity]);
        console.log("selectedCity1",selectedCity);
      } else if (cityOptions.length > 0) {
        setSelectedCities([cityOptions[0]]);
        console.log("selectedCity2",selectedCity);
      } else {
        setSelectedCities([]);
      }
    }
  }, [packageType, selectedCity, cityOptions]);
  // Add this useEffect to reset EditSelectedCities when bookingType or EditSelectedCountry changes
useEffect(() => {
  // Reset EditSelectedCities to empty array when bookingType changes
  setEditSelectedCities([]);
  // if (isEditing && packageType === 'TravelPackage') {
  //   // If EditSelectedCountry is Australia, set the Australian cities
  //   if (EditSelectedCountry === "Australia") {
  //     const australianCities = ["Sydney", "Melborne", "Perth"];
  //     setCityOptions(australianCities);
  //     setEditSelectedCities(australianCities);
  //     console.log("Setting Australian cities for EditSelectedCities:", australianCities);
  //   } else {
  //     // For other countries, filter cities from API data
  //     // You'll need to implement this based on your API structure
  //     setEditSelectedCities([]);
  //   }
  // }
}, [bookingType, EditSelectedCountry, isEditing, packageType]);
  // Fetch domestic cities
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

  // Fetch international countries and cities
  // Add a new state variable to store the raw API data
  const [rawLocationData, setRawLocationData] = useState([]);
  
  // In your fetchInternationalData function, add:
  const fetchInternationalData = async () => {
    setLoading(true);
    try {
      const locationData = {
        category: 'Hotel',
        tripType: 'International'
      };
      const response = await getLocationsByBookingType(locationData);
      if (response.success && response.data) {
        // Process the data to create a structure similar to countryData
        const countryMap = {};
        const countryList = [];
        
        response.data.forEach(item => {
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
        
        if (bookingType === 'International' && countryList.length > 0) {
          setSelectedCountry(countryList[0]);
          if (countryMap[countryList[0]] && countryMap[countryList[0]].length > 0) {
            setCityOptions(countryMap[countryList[0]]);
            setSelectedCity(countryMap[countryList[0]][0]);
          } else {
            setCityOptions([]);
            setSelectedCity('');
          }
        }
      }
    } catch (error) {
      console.error('Error fetching international data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial data loading
  useEffect(() => {
    fetchDomesticCities();
    fetchInternationalData();
  }, []);
  useEffect(() => {
    if (isEditing && packageType === 'TravelPackage') {
      console.log("EditSelectedCities in effect:", EditSelectedCities);
      // Make sure EditSelectedCities is an array
      if (EditSelectedCities && Array.isArray(EditSelectedCities) && EditSelectedCities.length > 0) {
        // This will force a re-render with the correct values
        setEditSelectedCities([...EditSelectedCities]);
      }
    }
  }, [isEditing, packageType]);
  // Handle booking type change
  useEffect(() => {
    if (bookingType === 'Domestic') {
      setCityOptions(domesticCities);
      setSelectedCountry('');
      if (domesticCities.length > 0) {
        setSelectedCity(domesticCities[0]);
      } else {
        setSelectedCity('');
      }
    } else {
      if (countries.length > 0) {
        setSelectedCountry(countries[0]);
        if (internationalData[countries[0]] && internationalData[countries[0]].length > 0) {
          setCityOptions(internationalData[countries[0]]);
          setSelectedCity(internationalData[countries[0]][0]);
        } else {
          setCityOptions([]);
          setSelectedCity('');
        }
      }
    }
  }, [bookingType, domesticCities, countries, internationalData]);



  // Rest of your component remains the same
  const [customername, setCustomerName] = useState('');
  const [printprice, setPrintPrice] = useState(0);
  const [sellingPrice, setSellingPrice] = useState(0);
  const [statusOptions, setStatusOptions] = useState([]);
  const [mobileNumber, setMobileNumber] = useState('');

  useEffect(() => {
    const fetchStatusOptions = async () => {
      try {
        const response = await getStatusesByBookingType(3);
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

  // Update city options when country changes
  useEffect(() => {
    if (bookingType === 'International' && selectedCountry) {
      // For international bookings, use cities from the selected country
      const cities = internationalData[selectedCountry] || [];
      setCityOptions(cities);
      setSelectedCity(cities.length > 0 ? cities[0] : '');
    } else {
      // For domestic bookings, use domestic cities
      setCityOptions(domesticCities);
      setSelectedCity(domesticCities.length > 0 ? domesticCities[0] : '');
    }
  }, [selectedCountry, bookingType, internationalData, domesticCities]);

  console.log("citiwes",EditSelectedCities)

  // Check if we're in edit mode and populate form fields
  useEffect(() => {
     
    const fetchBookingById=async()=>{

      console.log("location",location.state.bookingData);
      if(location.state && location.state.bookingData.BookingId){
        try{
          const bookingId = location.state.bookingData?.BookingId || location.state.bookingData?.id;
          const SourceType=location.state.bookingData.SourceType;
          console.log("type",SourceType);
          const response = await axios.get(`${apiUrl}/${SourceType}/bookings/${bookingId}`, {
            withCredentials: true
          });
        //  console.log("response",response);
          if (response.data && response.data.length > 0) {
            const bookingData = response.data[0];

           console.log("fetchedBooking",bookingData);
            setIsEditing(true);
            setBookingId(bookingData.BookingId);
              // Set form fields based on booking data
              if(SourceType==='Package'){
                setPackageType(`Travel${SourceType}`);

              }else{
                setPackageType(`Hotel`);
              }
             
      setBookingType(bookingData.BookingType || bookingData.booking_type || 'Domestic');
      setSelectedCountry(bookingData.Country || bookingData.country || '');
      const cityValue = bookingData.City || bookingData.city || indianCities[0];
      setEditSelectedCountry(bookingData.Country || bookingData.country || '');
      setEditSelectedCities(cityValue.includes(',') ? cityValue.split(',') : [cityValue]);
        // Handle dates with dayjs
        if (bookingData.CheckInDate || bookingData.check_in_date) {
          setCheckInDate(dayjs(bookingData.CheckInDate || bookingData.check_in_date));
        }
        
        if (bookingData.CheckOutDate || bookingData.check_out_date) {
          setCheckOutDate(dayjs(bookingData.CheckOutDate || bookingData.check_out_date));
        }
        setSelectedCity(bookingData.City)
        setHotelName(bookingData.HotelName || bookingData.hotel_name || '');
               // Convert single value to array or use existing array
               const starRating = bookingData.HotelStarRating || bookingData.hotel_star_rating;
               if (starRating) {
                 if (Array.isArray(starRating)) {
                   setHotelStarRating(starRating);
                 } else if (typeof starRating === 'string' && starRating.includes(',')) {
                   // Handle comma-separated string format
                   setHotelStarRating(starRating.split(',').map(item => item.trim()));
                 } else {
                   // Single value
                   setHotelStarRating([starRating.toString()]);
                 }
               } else {
                 setHotelStarRating(['5']);
               }
        setAdults(bookingData.Adults || bookingData.adults || 1);
        setChildren(bookingData.Children || bookingData.children || 0);
        setInfants(bookingData.Infants || bookingData.infants || 0);
        setAgeOfChildren(bookingData.AgeOfChildren || bookingData.age_of_children || '');
        setBudgetRange(bookingData.BudgetRange || bookingData.budget_range || '');
        setMealPlan(bookingData.MealPlan || bookingData.meal_plan || 'EP');
        setBookingStatus(bookingData.BookingStatus || bookingData.booking_status || 'Pending');
        setRemarks(bookingData.Remarks || bookingData.remarks || '');
        setSellingPrice(bookingData.SellingPrice || bookingData.selling_price || 0);
        setPrintPrice(bookingData.PrintPrice || bookingData.print_price || 0);
        setCustomerName(bookingData.CustomerName || bookingData.customername || '');
        setMobileNumber(bookingData.MobileNumber || bookingData.mobileNumber || '');

        if (bookingData.RoomsJson) {
          try {
            // Parse the RoomsJson string if it's a string
            const roomsData = typeof bookingData.RoomsJson === 'string' 
              ? JSON.parse(bookingData.RoomsJson) 
              : bookingData.RoomsJson;
              
            if (Array.isArray(roomsData) && roomsData.length > 0) {
              // Transform the data to match the rooms state format
              const formattedRooms = roomsData.map(room => ({
                adults: room.Adults || 2,
                cwb: room.CWB || 0,
                cnb: room.CNB || 0,
                infants: room.Infants || 0
              }));
              
              setRooms(formattedRooms);
            }
          } catch (error) {
            console.error('Error parsing rooms data:', error);
            // Fallback to basic room setup if parsing fails
            setRooms([{ 
              adults: bookingData.Adults || bookingData.adults || 2, 
              cwb: 0, 
              cnb: bookingData.Children || bookingData.children || 0, 
              infants: bookingData.Infants || bookingData.infants || 0 
            }]);
          }
        }
          }
        }catch(error){
          console.error('Error fetching booking by ID:', error);
          toast.error('Failed to load booking details');
        }
      }
    }
    fetchBookingById();
 
  }, []);
  console.log("bookingId:", bookingId);
  console.log("city", selectedCity);
  console.log("EditSelectedCities type:", typeof EditSelectedCities, "value:", EditSelectedCities);
  // Modify handleSubmit to handle both create and update
  const handleSubmit = async () => {
     
    const payload = {
      booking_type: bookingType,
      country: bookingType === 'International' ? selectedCountry : 'India',
    // Modify the payload city line
city: packageType === 'TravelPackage' ? 
(isEditing ? EditSelectedCities.join(',') : selectedCities.join(',')) : 
selectedCity,
      package_type: packageType,
      check_in_date: checkInDate ? checkInDate.format('YYYY-MM-DD') : null,
      check_out_date: checkOutDate ? checkOutDate.format('YYYY-MM-DD') : null,
      hotel_name: hotelName,
      hotel_star_rating: hotelStarRating,
      adults: parseInt(adults),
      children: children,
      infants: parseInt(infants),
      age_of_children: ageOfChildren,
      budget_range: budgetRange,
      meal_plan: mealPlan,
      booking_status: bookingStatus,
      remarks: remarks,
      customername: customername,  // added
      printprice: parseFloat(printprice),  // added
      sellingprice: parseFloat(sellingPrice),  // added
      rooms: rooms,  // send full rooms array
      mobileNumber
    };
    
  console.log("payload:", payload);
  
    try {
      let response;
      
      if (isEditing && bookingId) {
        // Update existing booking
           
        response = await axios.put(`${apiUrl}/hotel/bookings/${bookingId}`, payload, {
          withCredentials: true
        });
        toast.success('Hotel booking updated successfully!');
      } else {
        // Create new booking
        response = await axios.post(`${apiUrl}/hotel/bookings`, payload, {
          withCredentials: true
        });
   
      }
      console.log(response.data);
      
      if (response.data.success) {
        // If we were editing, go back to the previous page

        toast.success('Hotel booking created successfullyyy!');
        if (isEditing) {
          const returnPath = sessionStorage.getItem('returnToLocation') || '/';
          navigate(returnPath);
          return;
        }
        
        // Reset form fields for new booking
        setBookingType('Domestic');
        setSelectedCities([]);
        setSelectedCountry('');
        setSelectedCity('');
        setCheckInDate(null);
        setCheckOutDate(null);
        setHotelName('');
        setHotelStarRating(['5']);
        setAdults(1);
        setChildren(0);
        setInfants(0);
        setAgeOfChildren('');
        setBudgetRange('');
        setMealPlan('EP');
        setBookingStatus('Pending');
        setRemarks('');
        setMobileNumber('')
        setSellingPrice(0);
        setPrintPrice(0);
        setCustomerName('');
        setRooms([{ adults: 2, cwb: 0, cnb: 0, infants: 0 }]);
        setIsEditing(false);
     
        setPackageType('Hotel');
        
        console.log("setempty");
        
      }
    } catch (error) {
      console.error('Error with hotel booking:', error);
      // Show validation errors if any
      if (error.response?.data?.errors) {
        const errorMessages = error.response.data.errors
          .map(err => err.msg)
          .join('\n');
        toast.error(errorMessages);
      } else {
        toast.error(isEditing ? 'Failed to update hotel booking. Please try again.' : 'Failed to book hotel. Please try again.');
      }
    }
  };
  
  const [rooms, setRooms] = useState([
    { adults: 2, cwb: 0, cnb: 0, infants: 0 }
  ]);

  const handleGuestChange = (roomIndex, type, value) => {
    const newRooms = [...rooms];
    newRooms[roomIndex][type] = Math.max(0, parseInt(value) || 0);
    setRooms(newRooms);
  };

  const addRoom = () => {
    setRooms([...rooms, { adults: 2, cwb: 0, cnb: 0, infants: 0 }]);
  };
  
  const getTotalPassengers = () => {
    return rooms.reduce((total, room) => {
      return total + room.adults + room.cwb + room.cnb + room.infants;
    }, 0);
  };
  
  const handleCancel = () => {
    // Check if we came from another page (like MyQuery)
    const returnPath = sessionStorage.getItem('returnToLocation');
    
    if (isEditing) {
      // If we have a return path, navigate back to it
      navigate(returnPath);
    }else{
        setCustomerName('');
        setMobileNumber('');
        setSelectedCities([]);
        setBookingType('Domestic');
        setSelectedCountry('');
        setSelectedCity('');
        setCheckInDate(null);
        setCheckOutDate(null);
        setHotelName('');
        setHotelStarRating('5');
        setAdults(1);
        setChildren(0);
        setInfants(0);
        setAgeOfChildren('');
        setBudgetRange('');
        setPrintPrice(0);
        setSellingPrice(0);
        setMealPlan('EP');
        setBookingStatus('Pending');
        setRemarks('');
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

  console.log("we",EditSelectedCities,EditSelectedCountry);
  
  return (
    <Container sx={{ p: 3,  mx: 'auto',  }}>
       <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          Hotel Booking Form
        </Typography>

        {/* Booking Type */}
        <Grid container spacing={2}>
        <Grid item xs={6}>
          <TextField
              fullWidth
              label="Mobile Number"
              placeholder="90000 80000"
              margin="normal"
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
              margin="normal"
              value={customername}
              InputProps={{
                readOnly: isEditing, // Make readonly when in editing mode
              }}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </Grid>
         
          </Grid>
       
        <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
              <InputLabel >Booking Package Type</InputLabel>
              <Select
                value={packageType}
                onChange={(e) => {
                  setPackageType(e.target.value);
                 
                }}
                label="Hotel Or Package "
                inputProps={{
                  readOnly: isEditing, // Make readonly when in editing mode
                }}
              >
                <MenuItem value="Hotel">Hotel</MenuItem>
                <MenuItem value="TravelPackage">Package</MenuItem>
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

          {/* Country Selection - Only shown for International bookings */}
          {bookingType === 'International' && (
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal">
                <InputLabel >Country</InputLabel>
                <Select
                  value={isEditing ? EditSelectedCountry: selectedCountry}
                  onChange={(e) => {
                    
                    setSelectedCountry(e.target.value)
                    setEditSelectedCountry(e.target.value);
                  }}
                  label="Country"
                  disabled={loading}
                >
                  {loading ? (
                    <MenuItem value="">Loading...</MenuItem>
                  ) : (
                    Object.keys(internationalData).map((country) => (
                      <MenuItem key={country} value={country}>{country}</MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Grid>
          )}

          {/* City */}
                  
          <Grid item xs={12} sm={6}>
          <Grid item xs={12} sm={6}>
  <FormControl fullWidth margin="normal">
    <InputLabel>{isEditing ? "Cityyy" : "City"}</InputLabel>
    {packageType === 'TravelPackage' ? (
      // For Travel Package, use multiple select
      <Select
      multiple
      value={EditSelectedCities || []} // Add fallback empty array
      onChange={(e) => {
        console.log("New selected values:", e.target.value);
        setEditSelectedCities(e.target.value);
      }}
      label="City"
      renderValue={(selected) => {
        console.log("Rendering selected values:", selected);
        return selected.join(', ');
      }}
      disabled={bookingType === 'International' && !selectedCountry}
    >
        {cityOptions.map((city) => (
          <MenuItem key={city} value={city}>{city}</MenuItem>
        ))}
      </Select>
    ) : (
      // For Hotel, use single select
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
    )}
  </FormControl>
</Grid>
</Grid>
        </Grid>

        {/* Check-in and Check-out Dates */}
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <DatePicker
                label="Travel From"
                value={checkInDate}
                onChange={(newValue) => setCheckInDate(newValue)}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    margin: 'normal',
                   
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DatePicker
                label="Travel To"
                value={checkOutDate}
                onChange={(newValue) => setCheckOutDate(newValue)}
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

        {/* Hotel Details */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
          {/* <TextField
  fullWidth
  label="Hotel Name"
  margin="normal"
  value={hotelName}
  onChange={(e) => setHotelName(e.target.value)}
/> */}

          </Grid>
          <Grid item xs={12} sm={12}>
          <FormControl fullWidth margin="normal">
  <InputLabel>Hotel Star Rating</InputLabel>
  <Select
    multiple
    value={hotelStarRating}
    onChange={(e) => setHotelStarRating(e.target.value)}
    label="Hotel Star Rating"
  >
    <MenuItem value={'3'}>3 Star</MenuItem>
    <MenuItem value={'4'}>4 Star</MenuItem>
    <MenuItem value={'5'}>5 Star</MenuItem>
  </Select>
</FormControl>

          </Grid>
        </Grid>

        {/* Number of Guests */}
        <Typography variant="subtitle1" sx={{ mt: 2 }}>
          Number of Guests
        </Typography>
       
         {rooms.map((room, roomIndex) => (
          <Box key={roomIndex} sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Room {roomIndex + 1}
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={3}>
                <FormControl fullWidth>
                  <InputLabel>Adult/s</InputLabel>
                  <Select
                    value={room.adults}
                    label="Adult/s"
                    onChange={(e) => handleGuestChange(roomIndex, 'adults', e.target.value)}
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
                    onChange={(e) => handleGuestChange(roomIndex, 'cwb', e.target.value)}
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
                    onChange={(e) => handleGuestChange(roomIndex, 'cnb', e.target.value)}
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
                  <InputLabel>Infant/s</InputLabel>
                  <Select
                    value={room.infants}
                    label="Infant/s"
                    onChange={(e) => handleGuestChange(roomIndex, 'infants', e.target.value)}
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

<Box sx={{ display: 'flex', justifyContent: "flex-start", alignItems: 'center', mt: 2, mb: 3, }}>
          <Button
            variant="outlined"
            onClick={addRoom}
            startIcon={<AddIcon />}
            sx={{ mr: 2 }}
          >
            Add Another Room
          </Button> 
          <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }}>
            <PersonIcon sx={{ mr: 1 }} />
            Total Passengers: {getTotalPassengers()}
          </Typography>
        </Box>
       
        {/* Additional Details */}
        <Grid container spacing={2}>
          
        <Grid item xs={6}>
          <TextField
            fullWidth
            label="Print Price"
           
           value={printprice}
            onChange={(e) => setPrintPrice(e.target.value)}
           
          />
        </Grid>
        <Grid item xs={6}>
          <TextField
            fullWidth
            label="Selling Price"
            type="number"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
           
          />
        </Grid>

  
</Grid>



        {/* Meal Plan */}
        <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
    <TextField
      fullWidth
      label="Budget Range"
      placeholder="e.g. 500-1000"
      value={budgetRange}
      onChange={(e) => setBudgetRange(e.target.value)}
      margin="normal"
    />
  </Grid>
  <Grid item xs={12} sm={6}>
    <FormControl fullWidth margin="normal">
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
  </Grid>{
    isEditing && (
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
    )
  }
  
</Grid>


        {/* Remarks */}
        <TextField
  fullWidth
  label="Remarks"
  value={remarks}
  onChange={(e) => setRemarks(e.target.value)}
  margin="normal"
  multiline
  rows={3}
/>


        {/* Submit Button */}
        <Grid container spacing={2} sx={{ mt: 2, justifyContent: 'center' }}>
  <Grid item>
    <Button variant="contained" color="error" onClick={handleCancel}>
      Cancel
    </Button>
  </Grid>
  <Grid item>
  <Button variant="contained" color="success" onClick={handleSubmit}>
    {isEditing ? 'Update Booking' : 'Book Hotel'}
  </Button>

  </Grid>
</Grid>
        </Paper >
    </Container>
  );
}

export default HotelBooking;
// Add this useEffect after your other useEffects
