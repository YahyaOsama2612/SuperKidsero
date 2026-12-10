import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Layout from "./components/Layout";
import Home from "./Pages/Home";
import NotFound from "./Pages/NotFound";
import Dashboard from "./Pages/Dashboard/Dashboard";
import Organization from "./Pages/Organization/Organization";
import OrganizationAdd from "./Pages/Organization/OrganizationAdd";
import OrganizationType from "./Pages/OrganizationType/OrganizationType";
import OrganizationTypeAdd from "./Pages/OrganizationType/OrganizationTypeAdd";
import Invoices from "./Pages/Invoices/Invoices";
import Country from "./Pages/Country/Country";
import CountryAdd from "./Pages/Country/CountryAdd";
import City from "./Pages/City/City";
import CityAdd from "./Pages/City/CityAdd";
import Zone from "./Pages/Zone/Zone";
import ZoneAdd from "./Pages/Zone/ZoneAdd";
import VehicleType from "./Pages/VehicleType/VehicleType";
import VehicleTypeAdd from "./Pages/VehicleType/VehicleTypeAdd";
import Plan from "./Pages/Plan/Plan";
import PlanAdd from "./Pages/Plan/PlanAdd";
import InvoiceSettings from "./Pages/Settings/InvoiceSettings";
import Role from "./Pages/Role/Role";
import RoleAdd from "./Pages/Role/RoleAdd";
import Admin from "./Pages/Admins/Admin";
import AdminAdd from "./Pages/Admins/AdminAdd";
import Parents from "./Pages/Parents/Parents";
import ParentPlan from "./Pages/ParentPlan/ParentPlan";
import ParentPlanAdd from "./Pages/ParentPlan/ParentPlanAdd";
import Payouts from "./Pages/Payouts/Payouts";
import PaymentMethod from "./Pages/PaymentMethod/PaymentMethod";
import PaymentMethodAdd from "./Pages/PaymentMethod/PaymentMethodAdd";
import ParentPayments from "./Pages/ParentPayments/ParentPayments";
import Students from "./Pages/Students/Students";
import Subscribers from "./Pages/Subscribers/Subscribers";

// list + add + edit routes for one resource
const crud = (path, List, Add) => [
  { path, element: <List /> },
  { path: `${path}/add`, element: <Add /> },
  { path: `${path}/edit/:id`, element: <Add /> },
];

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true, // Home (module cards) on "/"
        element: <Home />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      ...crud("organizations", Organization, OrganizationAdd),
      ...crud("organization-types", OrganizationType, OrganizationTypeAdd),
      {
        path: "parents",
        element: <Parents />,
      },
      {
        path: "students",
        element: <Students />,
      },
      {
        path: "subscribers",
        element: <Subscribers />,
      },
      {
        path: "invoices",
        element: <Invoices />,
      },
      {
        path: "payouts",
        element: <Payouts />,
      },
      {
        path: "parent-payments",
        element: <ParentPayments />,
      },
      ...crud("countries", Country, CountryAdd),
      ...crud("cities", City, CityAdd),
      ...crud("zones", Zone, ZoneAdd),
      ...crud("vehicle-types", VehicleType, VehicleTypeAdd),
      ...crud("plans", Plan, PlanAdd),
      ...crud("parent-plans", ParentPlan, ParentPlanAdd),
      ...crud("payment-methods", PaymentMethod, PaymentMethodAdd),
      {
        path: "settings",
        element: <InvoiceSettings />,
      },
      ...crud("roles", Role, RoleAdd),
      ...crud("admins", Admin, AdminAdd),
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
export default router;
