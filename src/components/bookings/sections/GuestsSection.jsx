import React from 'react';
import { Typography, Grid, TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

function GuestsSection({ 
  adults, setAdults, 
  children, setChildren, 
  infants, setInfants, 
  ageOfChildren, setAgeOfChildren, 
  budgetRange, setBudgetRange, 
  mealPlan, setMealPlan 
}) {
  return (
    <>
      <Typography variant="subtitle1" sx={{ mt: 2 }}>
        Number of Guests
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            margin="normal"
            label="Adults"
            type="number"
            InputProps={{ inputProps: { min: 1 } }}
            value={adults}
            onChange={(e) => setAdults(parseInt(e.target.value) || 1)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            margin="normal"
            label="Children"
            type="number"
            InputProps={{ inputProps: { min: 0 } }}
            value={children}
            onChange={(e) => setChildren(parseInt(e.target.value) || 0)}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            margin="normal"
            label="Infants"
            type="number"
            InputProps={{ inputProps: { min: 0 } }}
            value={infants}
            onChange={(e) => setInfants(parseInt(e.target.value) || 0)}
          />
        </Grid>
      </Grid>

      {children > 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              margin="normal"
              label="Age of Children (comma separated)"
              value={ageOfChildren}
              onChange={(e) => setAgeOfChildren(e.target.value)}
              placeholder="e.g., 5, 7, 10"
            />
          </Grid>
        </Grid>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            margin="normal"
            label="Budget Range"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth margin="normal">
            <InputLabel>Meal Plan</InputLabel>
            <Select
              value={mealPlan}
              onChange={(e) => setMealPlan(e.target.value)}
              label="Meal Plan"
            >
              <MenuItem value="EP">EP (Room Only)</MenuItem>
              <MenuItem value="CP">CP (Breakfast)</MenuItem>
              <MenuItem value="MAP">MAP (Breakfast + Dinner)</MenuItem>
              <MenuItem value="AP">AP (All Meals)</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </>
  );
}

export default GuestsSection;