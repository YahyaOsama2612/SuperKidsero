import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { onlyKeys } from "@/lib/payload";
import { STATUS_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const KEYS = [
  "name",
  "nameAr",
  "description",
  "descriptionAr",
  "price",
  "durationDays",
  "includesFinancial",
  "includesTracking",
  "status",
];

// Parent plans (contract 5.3)
export default function ParentPlanAdd() {
  const { id } = useParams();
  const { record, isFetching } = useRecord("parent-plan", `${API}/parent-plans`, id);

  const fields = [
    { name: "name", label: "Plan name (English)", required: true },
    { name: "nameAr", label: "Plan name (Arabic)", required: true, dir: "rtl" },
    { name: "description", label: "Description (English)", type: "textarea", required: true },
    { name: "descriptionAr", label: "Description (Arabic)", type: "textarea", required: true, dir: "rtl" },
    { name: "price", label: "Price", type: "number", required: true },
    { name: "durationDays", label: "Duration (days)", type: "number", required: true },
    { name: "includesFinancial", label: "Includes financial (wallet & purchases)", type: "switch" },
    { name: "includesTracking", label: "Includes live tracking", type: "switch" },
    { name: "status", label: "Status", type: "select", required: true, options: STATUS_OPTIONS },
  ];

  const initialData = record || {
    includesFinancial: false,
    includesTracking: false,
    status: "active",
  };

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="parent plan"
      apiUrl={`${API}/parent-plans`}
      queryKey="parent-plans"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) => {
        const body = onlyKeys(data, KEYS);
        return {
          ...body,
          price: Number(body.price),
          durationDays: Math.round(Number(body.durationDays)),
          includesFinancial: Boolean(body.includesFinancial),
          includesTracking: Boolean(body.includesTracking),
        };
      }}
      onSuccessAction={() => window.history.back()}
    />
  );
}
