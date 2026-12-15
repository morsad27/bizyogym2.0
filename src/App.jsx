import { BrowserRouter, Routes, Route } from "react-router-dom";

// ADMIN AND STAFF PAGES
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import Memberships from "./pages/Memberships";
import DashboardLayout from "./layouts/DashboardLayout";
import Payments from "./pages/Payments";
import EntryLog from "./pages/EntryLog";
import Equipment from "./pages/Equipment";
import Incidents from "./pages/Incidents";
import RestrictedMembers from "./pages/RestrictedMembers";
import ActivityLogs from "./pages/ActivityLogs";
import MembershipExpiration from "./pages/MembershipExpiration";
import StaffAccounts from "./pages/StaffAccounts";
import Products from "./pages/Products";
import ProtectedRoute from "./components/ProtectedRoute";
import CustomerProtectedRoute from "./components/CustomerProtectedRoute";

import CustomerLogin from "./customer/pages/CustomerLogin";

// =========================================
// TEMPORARY CUSTOMER PAGE PLACEHOLDERS
// We will replace these with actual pages.
// =========================================

function CustomerHome() {
  return (
    <div>
      <h1>Welcome to Bizyo Gym</h1>
      <p>Your fitness journey starts here.</p>
      <a href="/customer/login">Customer Login</a>
    </div>
  );
}

// function CustomerLogin() {
//   return (
//     <div>
//       <h1>Bizyo Customer Login</h1>
//       <p>Customer login page will be implemented next.</p>
//     </div>
//   );
// }

function CustomerDashboard() {
  return (
    <div>
      <h1>Customer Dashboard</h1>
      <p>Welcome to your Bizyo customer account.</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =====================================
            ADMIN AND STAFF LOGIN
        ===================================== */}

        <Route path="/" element={<Login />} />

        {/* =====================================
            PUBLIC CUSTOMER WEBSITE
        ===================================== */}

        <Route path="/customer" element={<CustomerHome />} />

        <Route path="/customer/login" element={<CustomerLogin />} />

        {/* =====================================
            CUSTOMER PROTECTED ROUTES
        ===================================== */}

        <Route element={<CustomerProtectedRoute />}>
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        </Route>

        {/* =====================================
            ADMIN AND STAFF ROUTES
        ===================================== */}

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/members" element={<Members />} />

            <Route path="/memberships" element={<Memberships />} />

            <Route path="/entry-log" element={<EntryLog />} />

            <Route path="/payments" element={<Payments />} />

            <Route path="/equipment" element={<Equipment />} />

            <Route path="/incidents" element={<Incidents />} />

            <Route path="/restricted-members" element={<RestrictedMembers />} />

            <Route
              path="/membership-expiration"
              element={<MembershipExpiration />}
            />

            <Route path="/products" element={<Products />} />

            {/* ADMIN ONLY */}

            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/activity-logs" element={<ActivityLogs />} />

              <Route path="/staff-accounts" element={<StaffAccounts />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
