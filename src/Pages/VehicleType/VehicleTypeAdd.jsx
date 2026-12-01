import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { onlyKeys } from "@/lib/payload";
import { STATUS_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const VehicleTypeAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("vehicle-type", `${API}/vehicle/type`, id);

  const fields = [
    { name: "name", label: "Name (English)", required: true },
    { name: "nameAr", label: "Name (Arabic)", required: true, dir: "rtl" },
    { name: "capacity", label: "Capacity (seats)", type: "number", required: true },
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS, required: true },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="vehicle type"
      apiUrl={`${API}/vehicle/type`}
      queryKey="vehicle-types"
      fields={fields}
      initialData={record || { status: "active" }}
      transformPayload={(data) => onlyKeys(data, ["name", "nameAr", "capacity", "status"])}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default VehicleTypeAdd;
