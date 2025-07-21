import React from 'react';
import { Grid, TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

function HotelDetailsSection({ hotelName, setHotelName, hotelStarRating, setHotelStarRating }) {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={12}>
        <TextField
          fullWidth
          margin="normal"
          label="Hotel Name"
          value={hotelName}
          onChange={(e) => setHotelName(e.target.value)}
        />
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
  );
}

export default HotelDetailsSection;