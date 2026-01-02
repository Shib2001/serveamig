import { Routes, Route } from "react-router-dom";

// Agent
import Welcome from "../Agent/Welcome";
import Login from "../Agent/Login";
import Register from "../Agent/Register";
import AgentDashboard from "../Agent/AgentDashboard";
import ChildAgentDashboard from "../Agent/ChildAgentDashboard";
import GrandchildAgentDashboard from "../Agent/GrandchildAgentDashboard";
import AddCustomer from "../Agent/AddCustomer";
import RegistrationSuccess from "../Agent/RegistrationSuccess";

// Employee
import EmployeeWelcome from "../Employee/EmployeeWelcome";
import EmployeeLogin from "../Employee/EmployeeLogin";
import EmployeeRegister from "../Employee/EmployeeRegister";

// Sales
import SalesDashboard from "../Sales/SalesDashboard";
import PerformanceAnalysis from "../Sales/PerformanceAnalysis";

// QC
import QCDashboard from "../QC/DashboardLayout";
import DistributorPortfolio from "../QC/DistributorPortfolio";

// Admin
import AdminDashboard from "../admin/AdminDashboard";

export default function AppRoutes() {
  return (
    <Routes>

      {/* Main site → Agent area */}
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<AgentDashboard />} />
      <Route path="/child/dashboard" element={<ChildAgentDashboard />} />
      <Route path="/grandchild/dashboard" element={<GrandchildAgentDashboard />} />
      <Route path="/add-customer" element={<AddCustomer />} />
      <Route path="/registration-success" element={<RegistrationSuccess />} />

      {/* Employee entry */}
      <Route path="/employee" element={<EmployeeWelcome />} />
      <Route path="/employee/login" element={<EmployeeLogin />} />
      <Route path="/employee/register" element={<EmployeeRegister />} />

      {/* Sales module */}
      <Route path="/employee/sales/dashboard" element={<SalesDashboard />} />
      <Route path="/employee/sales/performance" element={<PerformanceAnalysis />} />

      {/* QC module */}
      <Route path="/employee/qc/dashboard" element={<QCDashboard />} />
      <Route path="/employee/qc/distributors" element={<DistributorPortfolio />} />

      {/* Admin module */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />

    </Routes>
  );
}
