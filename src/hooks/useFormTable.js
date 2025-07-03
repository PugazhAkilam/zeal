import { useState, useEffect } from 'react';
import {
  fetchBookings,
  fetchMyBookings,
  updateQueryStatus,
  fetchFlightBookingCities,
  fetchHotelBookingRooms
} from '../service/formtableService';

const useBookings = (bookingType, activeTab, startDate, endDate, searchQuery) => {
  const [rows, setRows] = useState([]);
  const [queryByUserCode, setQueryByUserCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasInProcessQuery, setHasInProcessQuery] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const fetchFunction = (activeTab === 0 || activeTab === 2) ? fetchBookings : fetchMyBookings;
      const response = await fetchFunction({
        sourceType: bookingType === 'all' ? undefined : bookingType,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        search: searchQuery,
        activetab: activeTab
      });

      const bookings = response.data;
      const userCode = response.queryByUserCode;

      setRows(bookings);
      setQueryByUserCode(userCode);
      setHasInProcessQuery(bookings.some(b => b.queryStatus === 'In-Process' && b.queryByUserCode === userCode));
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [bookingType, activeTab]);

  return {
    rows,
    loading,
    queryByUserCode,
    hasInProcessQuery,
    refetch: fetchData
  };
};

export const useBookingDialog = () => {
  const [flightCities, setFlightCities] = useState([]);
  const [hotelRooms, setHotelRooms] = useState([]);
  const [dialogType, setDialogType] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  const openDialog = async (rowData) => {
    try {
      setSelectedBookingId(rowData.BookingId);
      if (rowData.SourceType === 'Flight') {
        setDialogType('Flight');
        const res = await fetchFlightBookingCities(rowData.BookingId);
        setFlightCities(Array.isArray(res.data) ? res.data : []);
      } else if (rowData.SourceType === 'Hotel') {
        setDialogType('Hotel');
        const res = await fetchHotelBookingRooms(rowData.BookingId);
        setHotelRooms(Array.isArray(res.data) ? res.data : []);
      }
    } catch (err) {
      console.error('Dialog fetch error:', err);
    }
  };

  return {
    dialogType,
    selectedBookingId,
    flightCities,
    hotelRooms,
    openDialog,
    setDialogType,
    setSelectedBookingId,
    setFlightCities,
    setHotelRooms
  };
};

export const updateBookingQueryStatus = updateQueryStatus;

export default useBookings;
