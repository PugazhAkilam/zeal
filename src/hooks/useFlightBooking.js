import { useState, useEffect } from 'react';
import { getStatusesByBookingType } from '../services/statusService';
import dayjs from 'dayjs';

export const useFlightBooking = (initialBookingData = null) => {
  // Convert string dates to dayjs objects
  const convertToDate = (dateString) => {
    if (!dateString) return null;
    return dayjs(dateString);
  };

  // State initialization
  const [tripType, setTripType] = useState(initialBookingData?.tripType || 'Single');
  const [fareType, setFareType] = useState(initialBookingData?.fareType || 'Normal');
  const [departureDate, setDepartureDate] = useState(convertToDate(initialBookingData?.departureDate));
  const [returnDate, setReturnDate] = useState(convertToDate(initialBookingData?.returnDate));
  const [segment1Date, setSegment1Date] = useState(convertToDate(initialBookingData?.segment1Date));
  const [segment2Date, setSegment2Date] = useState(convertToDate(initialBookingData?.segment2Date));
  const [segment3Date, setSegment3Date] = useState(convertToDate(initialBookingData?.segment3Date));
  const [adults, setAdults] = useState(initialBookingData?.adults || 1);
  const [children, setChildren] = useState(initialBookingData?.children || 0);
  const [infants, setInfants] = useState(initialBookingData?.infants || 0);
  const [childrenAge, setChildrenAge] = useState(initialBookingData?.childrenAges || '');
  const [mobileNumber, setMobileNumber] = useState(initialBookingData?.mobileNumber || '');
  const [customername, setCustomerName] = useState(initialBookingData?.customername || '');
  const [bookingStatus, setBookingStatus] = useState(initialBookingData?.bookingStatus || 'Pending');
  const [remarks, setRemarks] = useState(initialBookingData?.remarks || '');
  const [statusOptions, setStatusOptions] = useState([]);
  const [cityPairs, setCityPairs] = useState([{ from: '', to: '' }]);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Initialize city pairs from booking data if available
  useEffect(() => {
    if (initialBookingData && initialBookingData.CityNames) {
      try {
        const cityNamesData = typeof initialBookingData.CityNames === 'string'
          ? JSON.parse(initialBookingData.CityNames)
          : initialBookingData.CityNames;

        if (Array.isArray(cityNamesData) && cityNamesData.length > 0) {
          const formattedCityPairs = cityNamesData.map(city => ({
            from: city.FromCity,
            to: city.ToCity
          }));

          setCityPairs(formattedCityPairs);
        }
      } catch (error) {
        console.error('Error parsing city pairs data:', error);
      }
    }
  }, [initialBookingData]);

  // Fetch status options
  useEffect(() => {
    const fetchStatusOptions = async () => {
      if (hasLoaded) return;

      try {
        const response = await getStatusesByBookingType(2); // Flight booking type ID
        if (response.success && response.data) {
          setStatusOptions(response.data);
          if (!initialBookingData?.bookingStatus) {
            setBookingStatus(response.data[0].Stat_Desc);
          }
          setHasLoaded(true);
        }
      } catch (error) {
        console.error('Error fetching status options:', error);
      }
    };

    fetchStatusOptions();
  }, [hasLoaded, initialBookingData]);

  // City pair management
  const addCityPair = () => {
    const lastPair = cityPairs[cityPairs.length - 1];
    setCityPairs([...cityPairs, { from: lastPair.to, to: '' }]);
  };

  const handleCityChange = (index, field, value) => {
    const newCityPairs = [...cityPairs];
    newCityPairs[index][field] = value;
    setCityPairs(newCityPairs);
  };

  // Reset form
  const resetForm = () => {
    setTripType('Single');
    setFareType('Normal');
    setDepartureDate(null);
    setReturnDate(null);
    setSegment1Date(null);
    setSegment2Date(null);
    setSegment3Date(null);
    setAdults(1);
    setChildren(0);
    setInfants(0);
    setChildrenAge('');
    setMobileNumber('');
    setCustomerName('');
    setBookingStatus(statusOptions[0]?.Stat_Desc || 'Pending');
    setRemarks('');
    setCityPairs([{ from: '', to: '' }]);
  };

  // Prepare form data for submission
  const getFormData = () => ({
    tripType,
    fareType,
    departureDate,
    returnDate,
    segment1Date,
    segment2Date,
    segment3Date,
    passengers: {
      adults,
      children,
      infants,
      childrenAge
    },
    mobileNumber,
    customername,
    bookingStatus,
    remarks,
    cityPairs
  });

  return {
    // Form state
    tripType, setTripType,
    fareType, setFareType,
    departureDate, setDepartureDate,
    returnDate, setReturnDate,
    segment1Date, setSegment1Date,
    segment2Date, setSegment2Date,
    segment3Date, setSegment3Date,
    adults, setAdults,
    children, setChildren,
    infants, setInfants,
    childrenAge, setChildrenAge,
    mobileNumber, setMobileNumber,
    customername, setCustomerName,
    bookingStatus, setBookingStatus,
    remarks, setRemarks,
    statusOptions,
    cityPairs,
    
    // Methods
    addCityPair,
    handleCityChange,
    resetForm,
    getFormData
  };
};