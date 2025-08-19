import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import axios from "axios";

const FlightOldQueryModal= ({
  open,
  onClose,
  reissues,
  apiUrl,
}) => {
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  useEffect(() => {
    if (open && reissues) {
      setLoading(true);
      axios
        .get(`${apiUrl}/flight/bookings/${reissues}`,
            {withCredentials:true}
        )
        .then((res) => {
          if (res.data.success && res.data.bookings?.length > 0) {
            setBookingData(res.data.bookings[0]);
          }
        })
        .catch((err) => {
          console.error("Error fetching flight booking:", err);
        })
        .finally(() => setLoading(false));
    }
  }, [open, reissues, apiUrl]);

  const parseCities = (citiesString) => {
    try {
      return JSON.parse(citiesString);
    } catch {
      return [];
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Old Flight Booking Query</DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <CircularProgress />
        ) : bookingData ? (
          <div>
            <Typography variant="h6" gutterBottom>
              General Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                 <Typography sx={{fontWeight:"bold"}}>CNF Code: {bookingData.cnfCode}</Typography>
                <Typography>Booking Name: {bookingData.bookingname}</Typography>
                <Typography>Customer: {bookingData.customername}</Typography>
                <Typography>Mobile: {bookingData.mobileNumber}</Typography>
                <Typography>Status: {bookingData.bookingStatus}</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography>Trip Type: {bookingData.tripType}</Typography>
                <Typography>Fare Type: {bookingData.fareType}</Typography>
                <Typography>Type: {bookingData.bookingType}</Typography>
                <Typography>Query Type: {bookingData.QueryType}</Typography>
              </Grid>
            </Grid>

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Passengers
            </Typography>
            <Typography>Adults: {bookingData.adults}</Typography>
            <Typography>Children: {bookingData.children}</Typography>
            <Typography>Infants: {bookingData.infants}</Typography>

            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Flight Segments
            </Typography>
            <Grid container spacing={2}>
              {parseCities(bookingData.CityNames).map(
                (segment, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography>
                          <strong>From:</strong> {segment.FromCity}
                        </Typography>
                        <Typography>
                          <strong>To:</strong> {segment.ToCity}
                        </Typography>
                        <Typography>
                          <strong>DepartureDate:</strong>{" "}
                          {new Date(segment.departureDate).toLocaleDateString()}
                        </Typography>
                        {bookingData.tripType === "Roundtrip" && (
                          <Typography>
                            <strong>Return Date:</strong>{" "}
                            {new Date(bookingData.returnDate).toLocaleDateString()}
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                )
              )}
            </Grid>
          </div>
        ) : (
          <Typography>No old flight booking data available.</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FlightOldQueryModal;
