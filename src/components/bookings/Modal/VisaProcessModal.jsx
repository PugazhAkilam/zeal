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

const VisaQueryModal= ({
  open,
  onClose,
  reissues,
  apiUrl,
}) => {
  const [loading, setLoading] = useState(false);
  const [visaData, setVisaData] = useState(null);

  useEffect(() => {
    if (open && reissues) {
      setLoading(true);
      axios
        .get(`${apiUrl}/visa/bookings/${reissues}`,
            {withCredentials:true}
        )
        .then((res) => {
          if (res.data.success && res.data.bookings?.length > 0) {
            setVisaData(res.data.bookings[0]);
          }
        })
        .catch((err) => {
          console.error("Error fetching flight booking:", err);
        })
        .finally(() => setLoading(false));
    }
  }, [open, reissues, apiUrl]);

//   const parseCities = (citiesString) => {
//     try {
//       return JSON.parse(citiesString);
//     } catch {
//       return [];
//     }
//   };
if (!visaData) return null;

  const renderField = (label, value) => (
    <Grid item xs={12} sm={6} key={label}>
      <Typography variant="subtitle2" color="textSecondary">
        {label}
      </Typography>
      <Typography variant="body1">{value ?? "—"}</Typography>
    </Grid>
  );
  return (
   <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Visa Process Details</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          
            {renderField("CNF Code", visaData.cnfCode)}
          {renderField("Customer Name", visaData.CustomerName)}

          {renderField("Mobile Number", visaData.mobile_number)}
          {renderField("Countries", visaData.countries)}
          {renderField("Visa Type", visaData.visa_type)}
          {renderField("travel_date", visaData.travel_date)}
          {renderField("Query Type", visaData.QueryType)}
          
          {renderField("Adults", visaData.adults)}
          {renderField("Children", visaData.children)}
          {renderField("Infants", visaData.infants)}
          {renderField("cnfCode", visaData.cnfCode)}
        
          {renderField("Remarks", visaData.remarks)}
         
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default VisaQueryModal;
