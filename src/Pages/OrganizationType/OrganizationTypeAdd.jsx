import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { onlyKeys } from "@/lib/payload";
import { API } from "@/config/api";

const OrganizationTypeAdd = () => {
  const { id } = useParams(); // edit mode when there is an id in the URL
  const { record, isFetching } = useRecord("organization-type", `${API}/organization/type`, id);

  const typeFields = [
    { name: "name", label: "Name (English)", required: true },
    { name: "nameAr", label: "Name (Arabic)", required: true, dir: "rtl" },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="organization-type"
      apiUrl={`${API}/organization/type`}
      queryKey="organization-types"
      fields={typeFields}
      initialData={record}
      transformPayload={(data) => onlyKeys(data, ["name", "nameAr"])}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default OrganizationTypeAdd;
