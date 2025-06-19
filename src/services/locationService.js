import api from './api';

// Location-related API calls
export const insertLocation = (locationData) =>
  api.post('/status/locations', locationData)
    .then(res => res.data);

export const getLocationsByBookingType = (locationData) =>
  api.get('/status/locations', { params: locationData })
    .then(res => res.data);

export const updateLocations = (id, locationData) =>
  api.put(`/status/locations/${id}`, locationData)
    .then(res => res.data);

export const deleteLocation = (id) =>
  api.delete(`/status/locations/${id}`)
    .then(res => res.data);