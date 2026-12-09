// Fixed select options shared by several pages
export const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inActive", label: "Inactive" },
];

// Payment methods (contract 11)
export const PAYMENT_METHOD_TYPES = [
  { value: "manual", label: "Manual (receipt upload)" },
  { value: "integration", label: "Integration (payment gateway)" },
];

// Gateway screen shows TEST / LIVE; the API wants test / live
export const GATEWAY_ENVIRONMENTS = [
  { value: "test", label: "TEST" },
  { value: "live", label: "LIVE" },
];

export const ACTIVE_FILTER_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

// Parent payments (contract 11.5)
export const PARENT_PAYMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "processing", label: "Processing" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
];
