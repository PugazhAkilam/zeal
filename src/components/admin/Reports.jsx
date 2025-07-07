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
  Chip,
} from '@mui/material';
import { DataGrid} from '@mui/x-data-grid';

import axios from 'axios';
const apiUrl = import.meta.env.VITE_API_URL;
const AdminDashboard = () => {
  const [adminList, setAdminList] = useState([]);
  const [selectedAdmin, setSelectedAdmin] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [bookingStats, setBookingStats] = useState({ completed: 0, pending: 0,inProgress:0,onHold:0,Cancelled:0 });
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
    const completed = data.filter(b => b.BookingStatus === 'CONFIRMED' || b.bookingStatus === 'COMPLETED' || b.bookingStatus==="CONFIRMED" || b.Status==="COMPLETED" || b.visa_status==="APPROVED").length;
    const pending = data.filter(b => b.bookingStatus === 'Pending' || b.visa_status==="Pending"||b.Status==='Pending' || b.BookingStatus ==='Pending').length;
    const inProgress = data.filter(b => b.bookingStatus === 'IN PROGRESS'||b.bookingStatus==='IN PROCESS'||b.BookingStatus==='IN PROGRESS'||b.BookingStatus==='IN PROCESS'|| b.visa_status==="IN PROCESS"||b.visa_status==="IN PROGRESS"||b.Status==='IN PROGRESS'||b.Status==='IN PROCESS').length;
    const onHold = data.filter(b => b.bookingStatus === 'ON HOLD' ||b.BookingStatus ==="ON HOLD" || b.visa_status==="ON HOLD"||b.Status==='ON HOLD').length;
    const Cancelled = data.filter(b => b.bookingStatus === 'CANCELLED' ||b.Status==='CANCELLED'||b.BookingStatus ==="CANCELLED"|| b.visa_status==="REJECTED").length;
    setBookingStats({ completed, pending,inProgress,onHold,Cancelled  });
  };
  console.log("bookings",bookings);
  const statusTemplate=(params)=>{
    const statusData = params.value || 'null';
    const status = statusData.toLowerCase();
    let chipColor;
    switch(status){
      case 'completed':
      case 'confirmed':
      case 'approved':
        chipColor='success';
        break;
      case 'rejected': 
        chipColor='error';
        break;
      case 'pending':
        chipColor='warning';
        break;
      case 'on hold':
        chipColor='info'
        break;
      case 'in process':
        chipColor='secondary';
        break;
      case 'in progress':
        chipColor='primary'
        break;
      default:
        chipColor='light';
        break;
    }
    return <Chip label={statusData} color={chipColor} sx={{fontSize:'12px'}}/>
  }

  const columns = [
    {field: 'id',headerName: 'Booking ID',width:'150'},
    {field: 'customer',headerName: 'Customer',width:'200'},
    {field: 'phNo',headerName: 'Mobile Number',width:'200'},
    {field: 'type',headerName: 'Type',width:'150'},
    {field: 'status',headerName: 'Status',width:'200',renderCell:statusTemplate},
    {field: 'admin',headerName: 'Admin',width:'200'},
    {field: 'date',headerName: 'Date',width:'150'},
  ];
  const paginationModel = { page: 0, pageSize: 50 };
 
  const rows=bookings.map((booking,index)=>({
    id:index+1,
    customer:booking.customername || booking.CustomerName || "null",
    phNo:booking.mobilenumber || booking.mobile_number || booking.mobileNumber || "null",
    type: booking.type,
    status:booking.bookingStatus || booking.BookingStatus ||booking.visa_status || booking.Status || "null",
    admin: booking.adminName,
    date: new Date(booking.createdAt || booking.CreatedOn || booking.created_on).toLocaleDateString()
  }))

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
            <MenuItem value="Package">Package</MenuItem>
            {/* <MenuItem value="TravelPackage">Travel Package</MenuItem> */}
          </Select>
        </FormControl>
      </Box>
      <Typography variant="h6" gutterBottom>Total Bookings ( {bookingStats.pending+bookingStats.inProgress+bookingStats.onHold+bookingStats.completed+bookingStats.Cancelled})</Typography>
      <Grid container spacing={2}>
      
      <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Pending Bookings</Typography>
              <Typography variant="h5" color="orange">{bookingStats.pending}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">In-Progress Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.inProgress}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">On-Hold Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.onHold}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Completed Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.completed}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} md={2.4}>
          <Card>
            <CardContent>
              <Typography variant="h6">Cancelled  Bookings</Typography>
              <Typography variant="h5" color="green">{bookingStats.Cancelled}</Typography>
            </CardContent>
          </Card>
        </Grid>
        
      </Grid>

      <Box mt={4}>
        <Typography variant="h6" gutterBottom>
          Bookings Overview
        </Typography>
        <Paper sx={{width: '100%' }}>
          <DataGrid
            rows={rows}
            columns={columns}
            initialState={{ pagination: { paginationModel } }}
            pageSizeOptions={[25,50,100]}
            sx={{ border: 0 }}
            getRowId={(row) => row.id || Math.random().toString()}
          />
        </Paper>
        {/*<TableContainer component={Paper}>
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
          
    const completed = data.filter(b => b.bookingStatus === 'Completed' || b.bookingStatus === 'COMPLETED' || b.bookingStatus==="Confirmed" || b.Status==="COMPLETED" || b.visa_status==="Approved").length;
    const pe  <TableBody>
              {bookings.map((booking,index) => (
                <TableRow key={index}>
                  <TableCell>{index+1}</TableCell>
                  <TableCell>{booking.customername || booking.CustomerName || "null"}</TableCell>
                  <TableCell>{booking.mobilenumber || booking.mobile_number || booking.mobileNumber}</TableCell>
                  <TableCell>{booking.type}</TableCell>
                  <TableCell>{booking.bookingStatus || booking.BookingStatus ||booking.visa_status || booking.Status}</TableCell>
                  <TableCell>{booking.adminName}</TableCell>
                  <TableCell>{new Date(booking.createdAt || booking.CreatedOn || booking.created_on).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>*/}
      </Box>
    </Box>
  );
};

export default AdminDashboard;