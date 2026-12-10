import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import ImageCell from "@/components/ImageCell";
import { Switch } from "@/components/ui/switch";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { useUpdate } from "@/hooks/useUpdate";
import { PAYMENT_METHOD_TYPES, ACTIVE_FILTER_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "type", label: "All types", type: "select", options: PAYMENT_METHOD_TYPES },
  { key: "isActive", label: "Active & inactive", type: "select", options: ACTIVE_FILTER_OPTIONS },
];

// Payment methods for parent plans (contract 11.4)
export default function PaymentMethod() {
  const navigate = useNavigate();
  const perms = usePermissions("payment-methods");
  const [filters, setFilters] = useState({});
  const update = useUpdate(`${API}/payment-methods`, "payment-methods");
  const list = usePaginatedList("payment-methods", `${API}/payment-methods`, filters);

  const columns = [
    { id: "logo", header: "", cell: ({ row }) => <ImageCell src={row.original.logo} /> },
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-800">{row.original.name}</div>
          <div className="text-xs text-slate-400" dir="rtl">{row.original.nameAr}</div>
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.type === "integration" ? "blue" : "gray"}>
          {row.original.type}
        </StatusBadge>
      ),
    },
    {
      id: "gateway",
      header: "Gateway",
      cell: ({ row }) => {
        const m = row.original;
        if (m.type !== "integration") return <span className="text-slate-400">–</span>;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <StatusBadge tone={m.environment === "live" ? "green" : "amber"}>
              {m.environment === "live" ? "LIVE" : "TEST"}
            </StatusBadge>
            {m.isDefault && <StatusBadge tone="blue">Default</StatusBadge>}
            {(!m.hasSecretKey || !m.hasHmac) && (
              <StatusBadge tone="red">Missing secrets</StatusBadge>
            )}
          </div>
        );
      },
    },
    {
      id: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <div className="flex items-center justify-center gap-2">
          {perms.edit && (
            <Switch
              checked={!!row.original.isActive}
              disabled={update.isPending}
              aria-label={`Set ${row.original.name} ${row.original.isActive ? "inactive" : "active"}`}
              onCheckedChange={(isActive) =>
                update.mutate({
                  id: row.original.id,
                  payload: { isActive },
                })
              }
            />
          )}
          <StatusBadge tone={row.original.isActive ? "green" : "gray"}>
            {row.original.isActive ? "active" : "inactive"}
          </StatusBadge>
        </div>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Payment Methods"
        columns={columns}
        {...list.tableProps}
        queryKey="payment-methods"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/payment-methods` : undefined}
        onAdd={perms.add ? () => navigate("/payment-methods/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/payment-methods/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
