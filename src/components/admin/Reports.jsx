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
    const response = await axios.get(`${apiUrl}/bookings/admin`);
    setAdminList(response.data);
  };

  const fetchBookings = async () => {
    const response = await axios.get(`${apiUrl}/bookings/admin?admin=${selectedAdmin}&type=${selectedType}`);
    const data = response.data;
    setBookings(data);

    const completed = data.filter(b => b.status === 'Completed').length;
    const pending = data.filter(b => b.status === 'Pending').length;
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
              <MenuItem key={admin.id} value={admin.id}>{admin.name}</MenuItem>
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
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Admin</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>{booking.id}</TableCell>
                  <TableCell>{booking.customerName}</TableCell>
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
