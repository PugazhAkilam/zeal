import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import {
  getStatusesByBookingType,
  addStatus,
  updateStatus,
  deleteStatus,
} from '../../../service/status';

const BookingStatusManagement = () => {
  const initialData = {
    Flight: [],
    Hotel: [],
    Visa: [],
    Travel: [],
  };
  const typeId = {
    Flight: "2",
    Hotel: "3",
    Travel: "4",
    Visa: "5",
  };

  const [loading, setLoading] = useState(false);
  const [type, setType] = useState("Flight"); // Default selected type
  const [status, setStatus] = useState("");
  const [statusData, setStatusData] = useState(initialData);
  const [editIndex, setEditIndex] = useState(null); // Track editing index

  const fetchStatuses = async () => {
    setLoading(true);

    try {
      const response = await getStatusesByBookingType(typeId[type]);
      if (response.success && response.data) {
        const statusDescriptions = response.data.map(
          (item) => ({id:item.Id,statusDesc:item.Stat_Desc || item.Stat_SDesc || item}
        ));
        setStatusData((prevData) => ({
          ...prevData,
          [type]: statusDescriptions,
        }));
      }
    } catch (error) {
      console.error("Error fetching statuses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if(typeId[type]) {
     fetchStatuses();
    }
  }, [type]);

  const handleSubmit = async(e) => {
    e.preventDefault();

    if (!status.trim()) return; // Prevent empty

    if (editIndex !== null) {
      try{
        console.log("statusData", status);
        const id = editIndex;
        
        const response = await updateStatus(id, { statusName: status });
        console.log("response", response.data);
        if (response.data) {
          console.log("Status updated successfully:", response.data);
          await fetchStatuses();
        } else {
          console.error("Failed to update status:", response);
        }
      }catch(error){
        console.error("Error updating status:", error);
      }
      // Clear edit state
      setEditIndex(null);
    } else {
      // Add new status
        try{
          const statusData = {
            statusName: status,
            bookingTypeId: typeId[type],
          };
          console.log("statusData", status, typeId[type]);
          const response = await addStatus(statusData);
          console.log("response", response.data);
          
          if (response.data) {
            console.log("Status added successfully:", response.data);
            await fetchStatuses();
            
          }
          else{
            console.error("Failed to add status:", response);
          }
        }catch(error){
          console.error("Error adding status:", error);
        }
    }
    // Clear text field
    setStatus("");
  };

  const handleEditClick = (id) => {
    setEditIndex(id);
    const oldStatus= statusData[type].find(item=>item.id===id)
    setStatus(oldStatus.statusDesc);
  };

  const handleDeleteClick = async(id) => {
    try{
      await deleteStatus(id);
     
      console.log("Status deleted successfully:");
      await fetchStatuses();
    }catch(error){
      console.error("Error deleting status:", error);
    }
    // If deleting the item you're editing → reset
    if (editIndex === id) {
      setEditIndex(null);
      setStatus("");
    }
  };

  return (
    <Box
      sx={{
     
        p: 3,
        border: "1px solid #ccc",
        borderRadius: "8px",
        mx: "auto",
        mt: 4,
      }}
    >
      <Typography variant="h5" sx={{ mb: 2, textAlign: "center" }}>
        Booking Status Management
      </Typography>
      <form onSubmit={handleSubmit}>
        {/* Dropdown */}
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel id="type-label">Type</InputLabel>
          <Select
            labelId="type-label"
            value={type}
            label="Type"
            onChange={(e) => {
              setType(e.target.value);
              setEditIndex(null); // Reset edit on type change
              setStatus(""); // Clear text field
            }}
          >
            <MenuItem value="Flight">Flight</MenuItem>
            <MenuItem value="Hotel">Hotel</MenuItem>
            <MenuItem value="Visa">Visa</MenuItem>
            <MenuItem value="Travel">Travel</MenuItem>
          </Select>
        </FormControl>

        {/* Status Text */}
        <TextField
          fullWidth
          label={editIndex !== null ? "Edit Status" : "New Status"}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ mb: 2 }}
        />

        {/* Submit Button */}
        <Button variant="contained" color="primary" sx={{width: editIndex===null?"100%":"49%"}} type="submit">
          {editIndex !== null ? "Update Status" : "Add Status"}
        </Button>
        {editIndex !== null && (
          <Button variant="contained" color="error" onClick={() => {setEditIndex(null)
          setStatus("")}} sx={{ width:"49%",ml:"2%" }}>
            Cancel Edit
          </Button>)}
      </form>

      <Divider sx={{ my: 3 }} />

      {/* Show Status List for selected Type */}
      <Typography variant="h6" sx={{ mb: 1 }}>
        Status List for {type}:
      </Typography>

      <List>
        {statusData[type].map((item) => (
          // <ListItem
          //   key={item.id}
          //   secondaryAction={
          //     <>
          //       <IconButton
          //         edge="end"
          //         onClick={() => handleEditClick(item.id)}
          //       >
          //         <EditIcon />
          //       </IconButton>
          //       <IconButton
          //         edge="end"
          //         onClick={() => handleDeleteClick(item.id)}
          //       >
          //         <DeleteIcon />
          //       </IconButton>
          //     </>
          //   }
          // >
            <ListItemText primary={item.statusDesc} />
          // </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default BookingStatusManagement;