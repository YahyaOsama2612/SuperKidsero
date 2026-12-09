import { useState } from "react";
import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { dropEmpty, onlyKeys, prepareImages } from "@/lib/payload";
import { PAYMENT_METHOD_TYPES, GATEWAY_ENVIRONMENTS } from "@/config/options";
import { API } from "@/config/api";

// contract 11.1 (shared) and 11.3 (integration only). Manual methods must not
// send any gateway key: the API answers 400.
const SHARED_KEYS = ["name", "nameAr", "type", "isActive", "logo"];
const GATEWAY_KEYS = [
  "environment", "isDefault", "secretKey", "publicKey", "integrationId", "hmac", "callbackUrl",
];
// write-only: blank on edit = keep the stored value (an empty string clears nothing)
const SECRET_KEYS = ["secretKey", "hmac"];

export default function PaymentMethodAdd() {
  const { id } = useParams();
  const { record, isFetching } = useRecord("payment-method", `${API}/payment-methods`, id);
  const isEdit = !!id;

  const [selectedType, setSelectedType] = useState();
  const type = selectedType ?? record?.type ?? "manual";
  const isIntegration = type === "integration";

  const secretLabel = (label, stored) =>
    isEdit ? `${label} (${stored ? "saved; blank keeps it" : "not set"})` : label;

  const fields = [
    { name: "name", label: "Name (English)", required: true },
    { name: "nameAr", label: "Name (Arabic)", required: true, dir: "rtl" },
    {
      name: "type",
      label: isEdit ? "Type (cannot be changed)" : "Type",
      type: "select",
      required: true,
      // type is fixed after create (11.1): only the current one is offered on edit
      options: isEdit ? PAYMENT_METHOD_TYPES.filter((o) => o.value === type) : PAYMENT_METHOD_TYPES,
      onChange: setSelectedType,
    },
    { name: "logo", label: "Logo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "isActive", label: "Active (visible to parents)", type: "switch" },
    ...(isIntegration
      ? [
          {
            name: "environment", label: "Environment", type: "select", required: true,
            options: GATEWAY_ENVIRONMENTS,
          },
          { name: "isDefault", label: "Default gateway (clears default on others)", type: "switch" },
          { name: "publicKey", label: "Public key", required: true },
          { name: "integrationId", label: "Integration ID", required: true },
          {
            name: "secretKey", label: secretLabel("Secret key", record?.hasSecretKey),
            type: "password", requiredOnCreate: true,
          },
          {
            name: "hmac", label: secretLabel("HMAC", record?.hasHmac),
            type: "password", requiredOnCreate: true,
          },
          { name: "callbackUrl", label: "Callback URL (absolute)", type: "url", required: true },
        ]
      : []),
  ];

  const initialData = record
    ? { ...record, secretKey: "", hmac: "" }
    : { type: "manual", isActive: true, isDefault: false, environment: "test" };

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="payment method"
      apiUrl={`${API}/payment-methods`}
      queryKey="payment-methods"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) => {
        const keys = isIntegration ? [...SHARED_KEYS, ...GATEWAY_KEYS] : SHARED_KEYS;
        let body = onlyKeys(data, keys);
        body = prepareImages(body, ["logo"]);
        if (isEdit) delete body.type; // PUT cannot change the type
        else body.type = type;
        body.isActive = !!data.isActive;
        if (isIntegration) {
          body.isDefault = !!data.isDefault;
          body = isEdit ? dropEmpty(body, SECRET_KEYS) : body;
        }
        return body;
      }}
      onSuccessAction={() => window.history.back()}
    />
  );
}
