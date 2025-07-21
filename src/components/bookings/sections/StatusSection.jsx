import React from 'react';
import { Typography, Grid, TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

function StatusSection({ statusOptions, bookingStatus, setBookingStatus, remarks, setRemarks }) {
  return (
    <>
      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Status & Remarks
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
            <InputLabel>Booking Status</InputLabel>
            <Select
              value={bookingStatus}
              onChange={(e) => setBookingStatus(e.target.value)}
              label="Booking Status"
            >
              {statusOptions.map((status) => (
                <MenuItem key={status.Stat_Desc} value={status.Stat_Desc}>
                  {status.Stat_Desc}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            margin="normal"
            label="Remarks"
            multiline
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </Grid>
      </Grid>
    </>
  );
}

export default StatusSection;