
import api from './api';

export const fetchBookings = async (params) => {
  try {
    const response = await api.get(`/bookings/all`, {params});
    return response.data;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
};
export const TrackQueryStatus=async(bookingId,bookingType)=>{
  try {
    const response = await api.get(`/status/track-query`, {
      params: {
        bookingId,
        bookingType
      }
    });
    return response;
  }catch (error) {
    console.error('Error tracking query status:', error);
    throw error;
  }
}
export const fetchMyBookings = async (params) => {
  console.log("params", params);
  
  try {
    // We'll use the same endpoint but add a myBookings flag
    const response = await api.get(`/bookings/mybooking`, {
      params: {
        ...params,
        myBookings: true // This flag will be used on the server to filter only user's bookings
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching my bookings:', error);
    throw error;
  }
};

export const updateQueryStatus = async (rowData, queryStatu) => {
  let tableName = '';
 // let newqueryStatus;
  let queryStatus;
  
  if (rowData.SourceType === 'Visa') {
    tableName = 'VisaProcess';
    queryStatus = 'REJECTED';
  } else if (rowData.SourceType === 'Flight') {
    tableName = 'FlightBookings';
     queryStatus = 'Cancelled';
  } else if (rowData.SourceType === 'Hotel') {
    tableName = 'HotelBookings';
     queryStatus = 'Cancelled';
  } else if (rowData.SourceType === 'Package') {
    tableName = 'packagebooking';
     queryStatus = 'Cancelled';
  }
    else if (rowData.SourceType === 'TravelPackage') {
    tableName = 'TravelPackageBookings';
  }

  return api.put(
    `/bookings/query-status`,{
      tableName,
      bookingId: rowData.BookingId,
      queryStatus
    }
  );
};

export const fetchFlightBookingCities = async (bookingId) => {
  return await api.get(`/status/flight-booking-cities/${bookingId}`);
};

export const fetchHotelBookingRooms = async (bookingId,sourceType) => {
  return await api.get(`/status/hotel-booking-rooms/${bookingId}`,{ sourceType });
};
export const fetchPackageBookingRooms = async (bookingId,sourceType) => {
  return await api.get(`/status/package-booking-rooms/${bookingId}`,{ sourceType });
};

