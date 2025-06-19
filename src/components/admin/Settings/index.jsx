import React from "react";
import { Grid } from "@mui/material";
import BookingStatusManagement from "./BookingStatusManagement";
import LocationManagement from "./LocationManagement";
import AddRegionForm from "./RegionManagement";

const Setting = () => {
  return (
    <>
      <Grid container>
        <Grid item xs={12} md={6} sx={{ p: 3 }}>
          <BookingStatusManagement />
        </Grid>
        <Grid item xs={12} md={6} sx={{ p: 3 }}>
          <LocationManagement />
        </Grid>
        <Grid item xs={12}md={6} sx={{ p: 3 }}>
        <AddRegionForm />
        </Grid>
      </Grid>
     
    </>
  );
};

export default Setting;