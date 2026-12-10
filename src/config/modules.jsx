import {
  LayoutDashboard,
  Building2,
  Tags,
  ReceiptText,
  MapPin,
  Globe,
  Map,
  Package,
  Bus,
  Briefcase,
  Settings,
  UserCog,
  ShieldCheck,
  Users,
  GraduationCap,
  BadgeCheck,
  Wallet,
  CreditCard,
  Landmark,
  BadgeDollarSign,
} from "lucide-react";

// Single registry for the Super Admin panel: drives the Home cards AND the sidebar.
// `module` = permission name from GET /role/permissions (no module = always visible).
export const modules = [
  {
    name: "Dashboard",
    key: "dashboard",
    icon: LayoutDashboard,
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    name: "Customers",
    key: "customers",
    icon: Building2,
    items: [
      { title: "Organizations", url: "/organizations", icon: Building2, module: "organizations" },
      { title: "Organization Types", url: "/organization-types", icon: Tags, module: "organization-types" },
      { title: "Parents", url: "/parents", icon: Users, module: "parents" },
      { title: "Students", url: "/students", icon: GraduationCap, module: "students" },
      { title: "Subscribers", url: "/subscribers", icon: BadgeCheck, module: "subscribers" },
      { title: "Invoices", url: "/invoices", icon: ReceiptText, module: "invoices" },
      { title: "Payouts", url: "/payouts", icon: Wallet, module: "payouts" },
      { title: "Parent Payments", url: "/parent-payments", icon: BadgeDollarSign, module: "parent-payments" },
    ],
  },
  {
    name: "Coverage",
    key: "coverage",
    icon: MapPin,
    items: [
      { title: "Countries", url: "/countries", icon: Globe, module: "countries" },
      { title: "Cities", url: "/cities", icon: MapPin, module: "cities" },
      { title: "Zones", url: "/zones", icon: Map, module: "zones" },
    ],
  },
  {
    name: "Settings",
    key: "settings",
    icon: Package,
    items: [
      { title: "Vehicle Types", url: "/vehicle-types", icon: Bus, module: "vehicle-types" },
      { title: "Plans", url: "/plans", icon: Briefcase, module: "plans" },
      { title: "Parent Plans", url: "/parent-plans", icon: CreditCard, module: "parent-plans" },
      { title: "Payment Methods", url: "/payment-methods", icon: Landmark, module: "payment-methods" },
      { title: "Invoice Settings", url: "/settings", icon: Settings, module: "settings" },
    ],
  },
  {
    name: "Team",
    key: "team",
    icon: UserCog,
    items: [
      { title: "Roles", url: "/roles", icon: ShieldCheck, module: "roles" },
      { title: "Admins", url: "/admins", icon: UserCog, module: "admins" },
    ],
  },
];
