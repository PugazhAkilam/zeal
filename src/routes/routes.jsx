import React from 'react';
import { Routes, Route } from 'react-router-dom';

import FlightBookingForm from '../components/bookings/FlightBookingForm';
import HotelBooking from '../components/bookings/HotelBooking';
import TravelPackage from '../components/bookings/TravelPackage';
import VisaPocess from '../components/bookings/VisaPocess';
import AuthPage from '../pages/AuthPage';
import AdminLayout from '../pages/LayOut';
import WelcomeDashboard from '../pages/WelcomeDashboard';
import ProfilePage from '../pages/ProfilePage';
import NotFound from '../pages/NotFoundPage';
import Unauthorized from '../pages/UnAuth';
import FormTable from '../components/FormTable';
import UserManagement from '../components/admin/UserManagement';
import MyQuery from '../components/MyQuery';
import AdminDashboard from '../components/admin/Reports';
import Setting from '../components/admin/Settings/index';
import ProtectedRoute from './protect.routes';
import AdminManagement from '../components/admin/AdminManagement';
import Hotel from '../components/bookings/Hotel';
import FormTable2 from '../components/FormTable2';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<AuthPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/401" element={<Unauthorized />} />
  
      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route element={<ProtectedRoute />}>
          <Route index element={<WelcomeDashboard />} />
          <Route path="flight" element={<FlightBookingForm />} />
          <Route path="hotel" element={<HotelBooking />} />
          <Route path="travel" element={<TravelPackage />} />
          <Route path="visa" element={<VisaPocess />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="table" element={<FormTable />} />
            <Route path="table2" element={<FormTable2 />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="myquery" element={<MyQuery />} />
          <Route path="myquery/:id" element={<MyQuery />} />
          <Route path="setting" element={<Setting />} />
          <Route path="reports" element={<AdminDashboard />} />
          <Route path="adminmanagement" element={<AdminManagement />} />
        </Route>
      </Route>

      {/* Super Admin Routes */}
      <Route path="/superadmin" element={<AdminLayout />}>
        <Route element={<ProtectedRoute />}>
          <Route index element={<WelcomeDashboard />} />
          <Route path="flight" element={<FlightBookingForm />} />
          <Route path="hotel" element={<HotelBooking />} />
          <Route path="hotel2" element={<Hotel />} />
          <Route path="travel" element={<TravelPackage />} />
          <Route path="visa" element={<VisaPocess />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="table" element={<FormTable />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="myquery" element={<MyQuery />} />
          <Route path="adminmanagement" element={<AdminManagement />} />
        </Route>
      </Route>

      {/* Anchor Routes */}
      <Route path="/anchor" element={<AdminLayout />}>
        <Route element={<ProtectedRoute />}>
          <Route index element={<WelcomeDashboard />} />
          <Route path="flight" element={<FlightBookingForm />} />
          <Route path="hotel" element={<HotelBooking />} />
          <Route path="travel" element={<TravelPackage />} />
          <Route path="visa" element={<VisaPocess />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="table" element={<FormTable />} />
          <Route path="myquery" element={<MyQuery />} />
        </Route>
      </Route>

           <Route path="flightedit" element={<FlightBookingForm />} />
          <Route path="hotel" element={<HotelBooking />} />
          <Route path="hotel2edit" element={<Hotel />} />
          <Route path="traveledit" element={<TravelPackage />} />
          <Route path="visaedit" element={<VisaPocess />} />
      {/* Fallback Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
