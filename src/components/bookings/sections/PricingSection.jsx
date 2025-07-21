import React from 'react';
import { Typography, Grid, TextField } from '@mui/material';

function PricingSection({ sellingPrice, setSellingPrice, printPrice, setPrintPrice }) {
  return (
    <>
      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Pricing
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            margin="normal"
            label="Selling Price"
            type="number"
            InputProps={{ inputProps: { min: 0 } }}
            value={sellingPrice}
            onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            margin="normal"
            label="Print Price"
            type="number"
            InputProps={{ inputProps: { min: 0 } }}
            value={printPrice}
            onChange={(e) => setPrintPrice(parseFloat(e.target.value) || 0)}
          />
        </Grid>
      </Grid>
    </>
  );
}

export default PricingSection;