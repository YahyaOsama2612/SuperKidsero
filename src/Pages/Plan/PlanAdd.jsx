import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { dropBlank, onlyKeys } from "@/lib/payload";
import { API } from "@/config/api";

const KEYS = [
  "name", "nameAr", "pricePerStudent", "pricePerVehicle",
  "freeStudentLimit", "freeVehicleLimit", "features", "featuresAr",
];
// features are edited one per line and sent as arrays
const toLines = (arr) => (Array.isArray(arr) ? arr.join("\n") : arr || "");
const fromLines = (text) => (text || "").split("\n").map((l) => l.trim()).filter(Boolean);

const PlanAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("plan", `${API}/plan`, id);

  const fields = [
    { name: "name", label: "Plan name (English)", required: true },
    { name: "nameAr", label: "Plan name (Arabic)", required: true, dir: "rtl" },
    { name: "pricePerStudent", label: "Price per student", type: "number", required: true },
    { name: "pricePerVehicle", label: "Price per vehicle", type: "number", required: true },
    { name: "freeStudentLimit", label: "Free students", type: "number", required: true },
    { name: "freeVehicleLimit", label: "Free vehicles", type: "number", required: true },
    { name: "features", label: "Features (English, one per line)", type: "textarea" },
    { name: "featuresAr", label: "Features (Arabic, one per line)", type: "textarea", dir: "rtl" },
  ];

  const initialData = record
    ? { ...record, features: toLines(record.features), featuresAr: toLines(record.featuresAr) }
    : undefined;

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="plan"
      apiUrl={`${API}/plan`}
      queryKey="plans"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) => ({
        ...dropBlank(onlyKeys(data, KEYS)),
        features: fromLines(data.features),
        featuresAr: fromLines(data.featuresAr),
      })}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default PlanAdd;
