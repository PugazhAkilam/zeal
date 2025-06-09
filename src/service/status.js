
import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL;

// Fetch all statuses
export const getAllStatuses = () => 
  axios.get(`${apiUrl}/status/statuses`, { withCredentials: true })
    .then(res => res.data);

// Fetch statuses by booking type ID
export const getStatusesByBookingType = (bookingTypeId) => 
  axios.get(`${apiUrl}/status/statuses/${bookingTypeId}`, { withCredentials: true })
    .then(res => res.data);