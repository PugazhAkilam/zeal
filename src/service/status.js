
import api from './api';
// Fetch all statuses
export const getAllStatuses = () => 
  api.get(`/status/statuses`)
    .then(res => res.data);

// Fetch statuses by booking type ID
export const getStatusesByBookingType = (bookingTypeId) => 
  api.get(`/status/statuses/${bookingTypeId}`)
    .then(res => res.data);

// Add new status
export const addStatus = (statusData) => 
  api.post(`/status/statuses`, statusData)
    .then(res => res.data);

// Edit status by ID
export const updateStatus = (id, statusData) =>
  api.put(`/status/statuses/${id}`, statusData)
    .then(res => res.data);

// Delete status by ID
export const deleteStatus = (id) =>
  api.delete(`/status/statuses/${id}`)
    .then(res => res.data);

// Get locations by booking type
export const getLocationsByBookingType = (locationData) =>
  api.get(`/status/locations`, { params: locationData})
    .then(res => res.data);

// Add new location
export const addLocation = (locationData) =>
  api.post(`/status/locations`, locationData)
    .then(res => res.data);

// Update location by ID
export const updateLocation = (id, locationData) =>
  api.put(`/status/locations/${id}`, locationData)
    .then(res => res.data);

// Delete location by ID
export const deleteLocation = (id) =>
  api.delete(`/status/locations/${id}`)
    .then(res => res.data);

// Add region
export const addRegion = (regionData) =>
  api.post(`/status/regions`, regionData)
    .then(res => res.data);

// Get all regions
export const getAllRegions = (bookingType) =>
  api.get(`/status/regions`, {
    params: bookingType ? { bookingType } : {}
  })
    .then(res => res.data);

// Update region by ID
export const updateRegion = (id, regionData) =>
  api.put(`/status/regions/${id}`, regionData)
    .then(res => res.data);

// Delete region by ID
export const deleteRegion = (id) =>
  api.delete(`/status/regions/${id}`)
    .then(res => res.data);