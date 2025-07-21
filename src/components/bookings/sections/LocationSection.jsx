import React from 'react';
import { Grid, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

function LocationSection({ locationData, selectedCities, editSelectedCities }) {
  const { 
    bookingType, 
    countries, 
    selectedCountry, 
    handleCountryChange,
    cityOptions, 
    selectedCity, 
    setSelectedCity,
    loading 
  } = locationData;

  return (
    <Grid container spacing={2}>
      {/* Country Selection - Only shown for International bookings */}
      {bookingType === 'International' && (
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
            <InputLabel>Country</InputLabel>
            <Select
              value={selectedCountry}
              onChange={handleCountryChange}
              label="Country"
              disabled={loading}
            >
              {loading ? (
                <MenuItem value="">Loading...</MenuItem>
              ) : (
                countries.map((country) => (
                  <MenuItem key={country} value={country}>{country}</MenuItem>
                ))
              )}
            </Select>
          </FormControl>
        </Grid>
      )}

      {/* City Selection */}
      <Grid item xs={12} sm={bookingType === 'International' ? 6 : 12}>
        <FormControl fullWidth margin="normal">
          <InputLabel>City</InputLabel>
          {Array.isArray(cityOptions) ? (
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
          ) : (
            <Select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              label="City"
              disabled={true}
            >
              <MenuItem value="">No cities available</MenuItem>
            </Select>
          )}
        </FormControl>
      </Grid>
    </Grid>
  );
}

export default LocationSection;