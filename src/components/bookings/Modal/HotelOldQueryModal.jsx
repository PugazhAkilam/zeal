import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  Box,
  Grid,
  Paper
} from "@mui/material";

const HotelOldQueryModal = ({ open, onClose, data }) => {
  if (!data) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Old Query Details</DialogTitle>
      <DialogContent dividers>
        {/* --- Top Booking Info --- */}
        <Box mb={2}>
              <Typography sx={{fontWeight:"bold"}}>CNF Code: {data.cnfCode}</Typography>
          <Typography variant="subtitle1"><strong>Booking Id:</strong> {data.BookingId}</Typography>
          <Typography variant="subtitle1"><strong>Booking Type:</strong> {data.BookingType}</Typography>
          <Typography variant="subtitle1"><strong>Status:</strong> {data.BookingStatus}</Typography>
          <Typography variant="subtitle1"><strong>Customer:</strong> {data.CustomerName}</Typography>
          <Typography variant="subtitle1"><strong>Mobile:</strong> {data.mobileNumber}</Typography>
          <Typography variant="subtitle1"><strong>Budget:</strong> {data.BudgetRange}</Typography>
          <Typography variant="subtitle1"><strong>Meal Plan:</strong> {data.MealPlan}</Typography>
          <Typography variant="subtitle1"><strong>Query Type:</strong> {data.QueryType}</Typography>
          <Typography variant="subtitle1"><strong>Remarks:</strong> {data.Remarks}</Typography>
        </Box>
        <Divider />

        {/* --- Cities --- */}
        {data.cities?.map((city, idx) => (
          <Paper key={city.city_id} elevation={2} style={{ padding: "12px", margin: "12px 0" }}>
            <Typography variant="h6">
              City {idx + 1}: {city.city} ({city.country})
            </Typography>
            <Typography variant="body2"><strong>Type:</strong> {city.booking_type}</Typography>
            <Typography variant="body2"><strong>Travel From:</strong> {new Date(city.TravelFrom).toLocaleDateString()}</Typography>
            <Typography variant="body2"><strong>Travel To:</strong> {new Date(city.TravelTo).toLocaleDateString()}</Typography>
            <Divider style={{ margin: "8px 0" }} />

            {/* Rooms */}
            <Typography variant="subtitle2">Rooms:</Typography>
            <Grid container spacing={2}>
              {city.rooms.map((room) => (
                <Grid item xs={6} key={room.Id}>
                  <Paper style={{ padding: "8px" }}>
                    <Typography variant="body2"><strong>Room {room.RoomNumber}</strong></Typography>
                    <Typography variant="body2">Adults: {room.Adults}</Typography>
                    <Typography variant="body2">CWB: {room.CWB}</Typography>
                    <Typography variant="body2">CNB: {room.CNB}</Typography>
                    <Typography variant="body2">Infants: {room.Infants}</Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default HotelOldQueryModal;
