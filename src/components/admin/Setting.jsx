// import React, { useState } from "react";
// import {
//   Box,
//   Button,
//   TextField,
//   Select,
//   MenuItem,
//   InputLabel,
//   FormControl,
//   Typography,
//   List,
//   ListItem,
//   ListItemText,
//   IconButton,
//   Divider,
// } from "@mui/material";
// import EditIcon from "@mui/icons-material/Edit";
// import DeleteIcon from "@mui/icons-material/Delete";

// const AddStatusForm = () => {
//   const initialData = {
//     Flight: ["Booked", "Checked-In", "Cancelled"],
//     Hotel: ["Reserved", "Checked-In", "Checked-Out"],
//     Visa: ["Applied", "Approved", "Rejected"],
//     Travel: ["Planned", "In Progress", "Completed"],
//   };

//   const [type, setType] = useState("Flight"); // Default selected type
//   const [status, setStatus] = useState("");
//   const [statusData, setStatusData] = useState(initialData);
//   const [editIndex, setEditIndex] = useState(null); // Track editing index

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     if (!status.trim()) return; // Prevent empty

//     if (editIndex !== null) {
//       // Update existing status
//       setStatusData((prevData) => ({
//         ...prevData,
//         [type]: prevData[type].map((item, index) =>
//           index === editIndex ? status : item
//         ),
//       }));

//       // Clear edit state
//       setEditIndex(null);
//     } else {
//       // Add new status
//       setStatusData((prevData) => ({
//         ...prevData,
//         [type]: [...prevData[type], status],
//       }));
//     }

//     // Clear text field
//     setStatus("");
//   };

//   const handleEditClick = (index) => {
//     setEditIndex(index);
//     setStatus(statusData[type][index]);
//   };

//   const handleDeleteClick = (index) => {
//     setStatusData((prevData) => ({
//       ...prevData,
//       [type]: prevData[type].filter((_, i) => i !== index),
//     }));

//     // If deleting the item you're editing → reset
//     if (editIndex === index) {
//       setEditIndex(null);
//       setStatus("");
//     }
//   };

//   return (
//     <Box sx={{ width: 500, p: 3, border: "1px solid #ccc", borderRadius: "8px", mx: "auto", mt: 4 }}>
//       <form onSubmit={handleSubmit}>
//         {/* Dropdown */}
//         <FormControl fullWidth sx={{ mb: 2 }}>
//           <InputLabel id="type-label">Type</InputLabel>
//           <Select
//             labelId="type-label"
//             value={type}
//             label="Type"
//             onChange={(e) => {
//               setType(e.target.value);
//               setEditIndex(null); // Reset edit on type change
//               setStatus(""); // Clear text field
//             }}
//           >
//             <MenuItem value="Flight">Flight</MenuItem>
//             <MenuItem value="Hotel">Hotel</MenuItem>
//             <MenuItem value="Visa">Visa</MenuItem>
//             <MenuItem value="Travel">Travel</MenuItem>
//           </Select>
//         </FormControl>

//         {/* Status Text */}
//         <TextField
//           fullWidth
//           label={editIndex !== null ? "Edit Status" : "New Status"}
//           value={status}
//           onChange={(e) => setStatus(e.target.value)}
//           sx={{ mb: 2 }}
//         />

//         {/* Submit Button */}
//         <Button variant="contained" color="primary" fullWidth type="submit">
//           {editIndex !== null ? "Update Status" : "Add Status"}
//         </Button>
//       </form>

//       <Divider sx={{ my: 3 }} />

//       {/* Show Status List for selected Type */}
//       <Typography variant="h6" sx={{ mb: 1 }}>
//         Status List for {type}:
//       </Typography>

//       <List>
//         {statusData[type].map((item, index) => (
//           <ListItem
//             key={index}
//             secondaryAction={
//               <>
//                 <IconButton edge="end" onClick={() => handleEditClick(index)}>
//                   <EditIcon />
//                 </IconButton>
//                 <IconButton edge="end" onClick={() => handleDeleteClick(index)}>
//                   <DeleteIcon />
//                 </IconButton>
//               </>
//             }
//           >
//             <ListItemText primary={item} />
//           </ListItem>
//         ))}
//       </List>
//     </Box>
//   );
// };

// export default AddStatusForm;
import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import axios from 'axios';
const apiUrl = import.meta.env.VITE_API_URL;
const AdminDashboard = () => {
  const [adminList, setAdminList] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [bookingStats, setBookingStats] = useState({ completed: 0, pending: 0 });
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchAdmins();
    fetchBookings();
  }, [selectedAdmin, selectedType]);

  const fetchAdmins = async () => {
    const response = await axios.get(`${apiUrl}/auth/anchors`,{
      withCredentials: true,
    });
    setAdminList(response.data.data);
  };

  const fetchBookings = async () => {
    const response = await axios.get(`${apiUrl}/bookings/admin?admin=${selectedAdmin}&type=${selectedType}`,{
      withCredentials: true,
    });
    const data = response.data;
    setBookings(data);

    const completed = data.filter(b => b.bookingStatus === 'Completed').length;
    const pending = data.filter(b => b.bookingStatus === 'Pending').length;
    setBookingStats({ completed, pending });
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>

      <Box display="flex" gap={2} mb={2}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Admin</InputLabel>
          <Select
            value={selectedAdmin}
            label="Filter by Admin"
            onChange={(e) => setSelectedAdmin(e.target.value)}
          >
            <MenuItem value="all">All Admins</MenuItem>
            {adminList.map(admin => (
              <MenuItem key={admin.User_Id} value={admin.user_Code}>{admin.user_Name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Booking Type</InputLabel>
          <Select
            value={selectedType}
            label="Filter by Booking Type"
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <MenuItem value="all">All Types</MenuItem>
            <MenuItem value="Flight">Flight</MenuItem>
            <MenuItem value="Hotel">Hotel</MenuItem>
            <MenuItem value="Visa">Visa</MenuItem>
            <MenuItem value="TravelPackage">Travel Package</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Completed Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.completed}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6">Pending Bookings</Typography>
              <Typography variant="h5" color="orange">{bookingStats.pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box mt={4}>
        <Typography variant="h6" gutterBottom>
          Bookings Overview
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Booking ID</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Mobile Number</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Admin</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((booking,index) => (
                <TableRow key={index}>
                  <TableCell>{index+1}</TableCell>
                  <TableCell>{booking.customername || booking.CustomerName || "null"}</TableCell>
                  <TableCell>{booking.mobilenumber || booking.mobile_number || booking.mobileNumber}</TableCell>
                  <TableCell>{booking.type}</TableCell>
                  <TableCell>{booking.status}</TableCell>
                  <TableCell>{booking.adminName}</TableCell>
                  <TableCell>{new Date(booking.date).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default AdminDashboard;
