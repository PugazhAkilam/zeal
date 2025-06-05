import React, { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  Typography,
  Divider,
  Button,
  Box
} from '@mui/material';
import dummyQuote from '../utils/dummy'; // or define inline

const MyQuoteEditPage = () => {
  const [quoteData, setQuoteData] = useState({});

  useEffect(() => {
    setQuoteData(dummyQuote); // load dummy data
  }, []);

  const handleChange = (field, value) => {
    setQuoteData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    console.log('Updated Quote:', quoteData);
    alert('Saved (see console)');
  };

  return (
    <Box sx={{ px: 4, py: 2 }}>
      <Typography variant="h5" gutterBottom>Edit Travel Quote</Typography>
      <Divider sx={{ mb: 3 }} />

      <Grid container spacing={2}>
        {[
          { label: 'User Name', field: 'UserName' },
          { label: 'Booking ID', field: 'BookingId' },
          { label: 'Package Type', field: 'PackageType' },
          { label: 'City', field: 'City' },
          { label: 'Check-In Date', field: 'CheckInDate', type: 'date' },
          { label: 'Check-Out Date', field: 'CheckOutDate', type: 'date' },
          { label: 'Hotel Name', field: 'HotelName' },
          { label: 'Hotel Rating', field: 'HotelRating', type: 'number' },
          { label: 'Adults', field: 'Adults', type: 'number' },
          { label: 'Children', field: 'Children', type: 'number' },
          { label: 'Infants', field: 'Infants', type: 'number' },
          { label: 'Children Ages', field: 'ChildrenAges' },
          { label: 'Budget', field: 'Budget' },
          { label: 'Meal Plan', field: 'MealPlan' },
          { label: 'Booking Status', field: 'BookingStatus' },
          { label: 'User Code', field: 'UserCode' },
          { label: 'Remarks', field: 'Remarks' },
        ].map(({ label, field, type = 'text' }, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <TextField
              fullWidth
              label={label}
              variant="standard" // 👈 Underline only
              type={type}
              value={
                type === 'date'
                  ? quoteData[field]?.slice(0, 10) || ''
                  : quoteData[field] ?? ''
              }
              onChange={e => handleChange(field, e.target.value)}
              InputLabelProps={type === 'date' ? { shrink: true } : {}}
            />
          </Grid>
        ))}
      </Grid>

      <Box mt={4}>
        <Button variant="contained" onClick={handleSave}>
          Save Changes
        </Button>
      </Box>
    </Box>
  );
};

export default MyQuoteEditPage;
