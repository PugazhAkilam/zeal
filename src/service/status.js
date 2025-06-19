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

// Add new status
export const addStatus = (statusData) => 
  axios.post(`${apiUrl}/status/statuses`, statusData, { withCredentials: true })
    .then(res => res.data);

// Edit status by ID
export const updateStatus = (id, statusData) =>
  axios.put(`${apiUrl}/status/statuses/${id}`, statusData, { withCredentials: true })
    .then(res => res.data);

// Delete status by ID
export const deleteStatus = (id) =>
  axios.delete(`${apiUrl}/status/statuses/${id}`, { withCredentials: true })
    .then(res => res.data);

// Get locations by booking type
export const getLocationsByBookingType = (locationData) =>
  axios.get(`${apiUrl}/status/locations`, { params: locationData, withCredentials: true })
    .then(res => res.data);

// Add new location
export const addLocation = (locationData) =>
  axios.post(`${apiUrl}/status/locations`, locationData, { withCredentials: true })
    .then(res => res.data);

// Update location by ID
export const updateLocation = (id, locationData) =>
  axios.put(`${apiUrl}/status/locations/${id}`, locationData, { withCredentials: true })
    .then(res => res.data);

// Delete location by ID
export const deleteLocation = (id) =>
  axios.delete(`${apiUrl}/status/locations/${id}`, { withCredentials: true })
    .then(res => res.data);

// Add region
export const addRegion = (regionData) =>
  axios.post(`${apiUrl}/status/regions`, regionData, { withCredentials: true })
    .then(res => res.data);

// Get all regions
export const getAllRegions = () =>
  axios.get(`${apiUrl}/status/regions`, { withCredentials: true })
    .then(res => res.data);

// Update region by ID
export const updateRegion = (id, regionData) =>
  axios.put(`${apiUrl}/status/regions/${id}`, regionData, { withCredentials: true })
    .then(res => res.data);

// Delete region by ID
export const deleteRegion = (id) =>
  axios.delete(`${apiUrl}/status/regions/${id}`, { withCredentials: true })
    .then(res => res.data);