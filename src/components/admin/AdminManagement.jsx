import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  CircularProgress,
  FormControl,
  InputLabel,
  OutlinedInput,
  InputAdornment,
  IconButton
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import axios from 'axios';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import api from '../../service/api';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
function AdminManagement() {
  // State for dialog
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [admins, setAdmins] = useState([]);
  
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState(null);
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  //const [confirmPassword, setConfirmPassword] = useState('');
  console.log("password",password);
  
  // Add state for edit mode
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  // const handleClickShowConfirmPassword = () => {
  //   setShowConfirmPassword(!showConfirmPassword);
  // };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };
  // Fetch admins on component mount
  useEffect(() => {
    fetchAdmins();
  }, []);
  
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await api.get('/auth/admins');
      setAdmins(response.data.data);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast.error('Failed to fetch admin list');
    } finally {
      setLoading(false);
    }
  };
  
  const handleOpenDialog = () => {
    setIsEditMode(false);
    setOpenDialog(true);
  };
  
  // Add function to handle edit button click
  const handleEditAdmin = (admin) => {
    setIsEditMode(true);
    setEditingAdminId(admin.User_Id);
    
    // Set form values with admin data
    setName(admin.user_Name);
    setEmail(admin.user_Email);
    setDob(dayjs(admin.dob)); // Convert to dayjs object for DatePicker
    setMobileNumber(admin.mobileNumber);
    setPassword(admin.password);
    setOpenDialog(true);
  };
  
  const handleCloseDialog = () => {
    setOpenDialog(false);
    // Reset form fields
    setName('');
    setEmail('');
    setDob(null);
    setMobileNumber('');
    setPassword('');
    setIsEditMode(false);
    setEditingAdminId(null);
  };
  
  const handleSubmit = async () => {
    try {
      if (!name || !email || !dob || !mobileNumber ||!password) {
        toast.error('Please fill all required fields');
        return;
      }
      
      setLoading(true);
      const formattedDob = dayjs(dob).format('YYYY-MM-DD');
      
      if (isEditMode) {
        // Update existing admin
        await api.put(`/auth/admin/${editingAdminId}`, {
          name,
          email,
          password,
          dob: formattedDob,
          mobile: mobileNumber
        });
        
        toast.success('Admin updated successfully');
      } else {
        // Create new admin
        await api.post('/auth/registerbyadmin', {
          name,
          email,
          password,
          dob: formattedDob,
          mobile: mobileNumber
        });
        
        toast.success('Admin created successfully');
      }
      
      handleCloseDialog();
      fetchAdmins(); // Refresh the admin list
    } catch (error) {
      console.error(`Error ${isEditMode ? 'updating' : 'creating'} admin:`, error);
      toast.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} admin`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleToggleActive = async (adminId, currentStatus) => {
    try {
      setLoading(true);
      await api.put(`/auth/admin/${adminId}/status`, {
        active: !currentStatus
      });
      
      toast.success('Admin status updated successfully');
      fetchAdmins(); // Refresh the admin list
    } catch (error) {
      console.error('Error updating admin status:', error);
      toast.error('Failed to update admin status');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3} mt={5}>
        <Typography variant="h4" gutterBottom>
          Admin Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={handleOpenDialog}
        >
          Create Admin
        </Button>
      </Stack>
      
      {/* Admin List Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Admin ID</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Mobile Number</TableCell>
              <TableCell>DOB</TableCell>
              <TableCell>Active</TableCell>
              <TableCell>Edit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : admins.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No admins found
                </TableCell>
              </TableRow>
            ) : (
              admins.map((admin) => (
                <TableRow key={admin.User_Id}>
                  <TableCell>{admin.user_Code}</TableCell>
                  <TableCell>{admin.user_Name}</TableCell>
                  <TableCell>{admin.user_Email}</TableCell>
                  <TableCell>{admin.mobileNumber}</TableCell>
                  <TableCell>{new Date(admin.dob).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Checkbox
                      checked={admin.active_Flag === 1 || admin.active_Flag === true}
                      onChange={() => handleToggleActive(admin.User_Id, admin.active_Flag === 1 || admin.active_Flag === true)}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleEditAdmin(admin)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
      {/* Create/Edit Admin Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{isEditMode ? 'Edit Admin' : 'Create New Admin'}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 2 }}>
            <TextField
              fullWidth
              margin="normal"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <TextField
              fullWidth
              margin="normal"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
              <FormControl fullWidth margin="normal" variant="outlined">
                <InputLabel htmlFor="password">Password</InputLabel>
                <OutlinedInput
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="Password"
                />
              </FormControl>
       

            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Date of Birth"
                value={dob}
                onChange={(newValue) => setDob(newValue)}
                renderInput={(params) => (
                  <TextField {...params} fullWidth margin="normal" required />
                )}
                sx={{ width: '100%', mt: 2, mb: 1 }}
              />
            </LocalizationProvider>
            <TextField
              fullWidth
              margin="normal"
              label="Mobile Number"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained" 
            color="primary"
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update' : 'Create')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminManagement;