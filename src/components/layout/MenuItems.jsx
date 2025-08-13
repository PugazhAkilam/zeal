import FlightIcon from '@mui/icons-material/Flight';
import HotelIcon from '@mui/icons-material/Hotel';
import LuggageIcon from '@mui/icons-material/Luggage';
import VisaIcon from '@mui/icons-material/DocumentScanner';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import SettingsIcon from '@mui/icons-material/Settings';
import AssignmentIcon from '@mui/icons-material/Assignment';
import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import TableChartIcon from '@mui/icons-material/TableChart';




export const getMenuItems = (user,loading) => {

    console.log("user",user);
    
   
    // Add to menuItems array in getMenuItems function
    if (user?.userType === 1) {
      return [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/superadmin' },
        { 
          text: 'Flight', 
          icon: <EditCalendarIcon />, 
          path: '/superadmin/flight',
          subMenu: [
            { text: 'Flight', icon: <FlightIcon />, path: '/superadmin/flight' },
            // { text: 'Hotel', icon: <HotelIcon />, path: '/superadmin/hotel' },
            { text: 'Hotel2', icon: <HotelIcon />, path: '/superadmin/hotel2' },
            // { text: 'Travel', icon: <LuggageIcon />, path: '/superadmin/travel' },
            { text: 'Visa', icon: <VisaIcon />, path: '/superadmin/visa' },
          ]
        },
        
        { text: 'AlL Pending Query', icon: <TableChartIcon />, path: '/admin/table' },
         { text: 'Booked Query', icon: <TableChartIcon />, path: '/admin/table2' },
        // { text: 'My Progress Query', icon: <AssignmentIcon />, path: '/superadmin/myquery' },
        { text: 'User Management', icon: <ManageAccountsIcon />, path: '/superadmin/users' },
      ];
    } else if (user?.userType === 2) {
      return [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
      
        { 
          text: 'Booking', 
          icon: <EditCalendarIcon />, 
          path: '/superadmin/flight',
          subMenu: [
            { text: 'Flight', icon: <FlightIcon />, path: '/admin/flight' },
            // { text: 'Hotel', icon: <HotelIcon />, path: '/admin/hotel' },
            { text: 'Hotel2', icon: <HotelIcon />, path: '/superadmin/hotel2' },
        // { text: 'Travel', icon: <LuggageIcon />, path: '/admin/travel' },
        { text: 'Visa', icon: <VisaIcon />, path: '/admin/visa' },
          ]
        },
       
        { text: 'AlL Pending Query', icon: <TableChartIcon />, path: '/admin/table' },
          { text: 'Booked Query', icon: <TableChartIcon />, path: '/admin/table2' },
        // { text: 'My Progress Query', icon: <AssignmentIcon />, path: '/superadmin/myquery' },
        { text: 'Customer Query', icon: <ManageAccountsIcon />, path: '/admin/users' },
      
        { text: 'Anchor Reports', icon: <SummarizeIcon />, path: '/admin/reports' },
        { text: 'Admin Management', icon: <ManageAccountsIcon />, path: '/admin/adminmanagement' },
        { text: 'Settings', icon: <SettingsIcon />, path: '/admin/setting' },
        
      ];
    } else if (user?.userType === 3) {
      return [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/anchor' },
        { text: 'Flight', icon: <FlightIcon />, path: '/anchor/flight' },
        // { text: 'Hotel', icon: <HotelIcon />, path: '/anchor/hotel' },
        { text: 'Hotel2', icon: <HotelIcon />, path: '/superadmin/hotel2' },
        // { text: 'Travel', icon: <LuggageIcon />, path: '/anchor/travel' },
        { text: 'Visa', icon: <VisaIcon />, path: '/anchor/visa' },
        // { text: 'Settings', icon: <SettingsIcon />, path: '/admin/setting' },
        { text: 'AlL Pending Query', icon: <TableChartIcon />, path: '/admin/table' },
          { text: 'Booked Query', icon: <TableChartIcon />, path: '/admin/table2' },
        // { text: 'My Progress Query', icon: <AssignmentIcon />, path: '/superadmin/myquery' },
      ];
    }
    return []; // Return empty array if no user type matches
  };