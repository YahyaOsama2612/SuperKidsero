import { useState } from "react";
import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { ClearOnChange } from "@/components/FormEffects";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import {
  dropBlank, dropEmpty, nullIfEmpty, onlyKeys, prepareImages, toFormValues,
} from "@/lib/payload";
import { STATUS_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const KEYS = [
  "name", "nameAr", "email", "phone", "password", "address", "addressAr",
  "countryId", "cityId", "orgTypeId", "status", "logo", "orgCollectCash",
  "cuttingDate", "dueDuration", "collectDate", "planId",
];
// blank = use the global invoice settings
const NULLABLE = ["cuttingDate", "dueDuration", "collectDate"];

const OrganizationAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("organization", `${API}/organization`, id);

  // cities depend on the chosen country
  const [selectedCountry, setSelectedCountry] = useState();
  const countryId = selectedCountry ?? (record?.countryId != null ? String(record.countryId) : "");

  const { options: countries } = useOptions(`${API}/country`);
  const { options: cities } = useOptions(`${API}/city`, {
    params: { countryId },
    enabled: !!countryId,
  });
  const { options: orgTypes } = useOptions(`${API}/organization/type`);
  // contract 10: school plan dropdown (id, name, nameAr only)
  const { options: plans } = useOptions(`${API}/plan/select`);

  const fields = [
    { name: "name", label: "Name (English)", required: true },
    { name: "nameAr", label: "Name (Arabic)", required: true, dir: "rtl" },
    { name: "email", label: "Email (admin login)", type: "email", required: true },
    { name: "phone", label: "Phone", type: "tel", required: true },
    { name: "password", label: "Password (min 6)", type: "password", requiredOnCreate: true },
    { name: "address", label: "Address (English)", required: true },
    { name: "addressAr", label: "Address (Arabic)", required: true, dir: "rtl" },
    {
      name: "countryId", label: "Country", type: "select", required: true,
      options: countries, onChange: setSelectedCountry,
    },
    { name: "cityId", label: "City", type: "select", required: true, options: cities },
    { name: "orgTypeId", label: "Organization type", type: "select", required: true, options: orgTypes },
    // required on create; on edit it sets or changes the plan (older orgs have none)
    { name: "planId", label: "School plan", type: "select", requiredOnCreate: true, options: plans },
    { name: "status", label: "Status", type: "select", required: true, options: STATUS_OPTIONS },
    { name: "logo", label: "Logo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "orgCollectCash", label: "Organization collects cash itself", type: "switch" },
    { name: "cuttingDate", label: "Cutting date (blank = global setting)", type: "date" },
    { name: "dueDuration", label: "Due duration in days", type: "number" },
    { name: "collectDate", label: "Collect date", type: "date" },
  ];

  const initialData = record
    ? toFormValues(record, { ids: ["countryId", "cityId", "orgTypeId", "planId"] })
    : { status: "active", orgCollectCash: false };

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="organization"
      apiUrl={`${API}/organization`}
      queryKey="organizations"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) => {
        let body = onlyKeys(data, KEYS);
        body = prepareImages(body, ["logo"]);
        body = dropEmpty(body, ["password"]);
        body = nullIfEmpty(dropBlank(body), NULLABLE);
        body.orgCollectCash = !!data.orgCollectCash;
        return body;
      }}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => <ClearOnChange form={form} watchField="countryId" field="cityId" />}
    </AddPage>
  );
};

export default OrganizationAdd;
