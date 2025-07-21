import React from 'react';
import { Grid } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

function DateSection({ checkInDate, setCheckInDate, checkOutDate, setCheckOutDate }) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <DatePicker
            label="Check-in Date"
            value={checkInDate}
            onChange={(newValue) => setCheckInDate(newValue)}
            renderInput={(params) => <div {...params} style={{ width: '100%' }} />}
            sx={{ width: '100%', mt: 2 }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <DatePicker
            label="Check-out Date"
            value={checkOutDate}
            onChange={(newValue) => setCheckOutDate(newValue)}
            renderInput={(params) => <div {...params} style={{ width: '100%' }} />}
            sx={{ width: '100%', mt: 2 }}
          />
        </Grid>
      </Grid>
    </LocalizationProvider>
  );
}

export default DateSection;