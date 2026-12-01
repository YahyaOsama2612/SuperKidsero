import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { onlyKeys, toFormValues } from "@/lib/payload";
import { API } from "@/config/api";

const CityAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("city", `${API}/city`, id);
  const { options: countries, isLoading } = useOptions(`${API}/country`);

  const cityFields = [
    { name: "name", label: "Name (English)", required: true },
    { name: "nameAr", label: "Name (Arabic)", required: true, dir: "rtl" },
    { name: "countryId", label: "Country", required: true, type: "select", options: countries },
  ];

  if (isFetching || isLoading) return <LoadingSpinner />;

  return (
    <AddPage
      title="city"
      apiUrl={`${API}/city`}
      queryKey="cities"
      fields={cityFields}
      initialData={toFormValues(record, { ids: ["countryId"] })}
      transformPayload={(data) => onlyKeys(data, ["name", "nameAr", "countryId"])}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default CityAdd;
