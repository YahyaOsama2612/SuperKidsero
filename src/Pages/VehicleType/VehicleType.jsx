import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { STATUS_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "status", label: "All statuses", type: "select", options: STATUS_OPTIONS },
];

export default function VehicleType() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("vehicle-types");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("vehicle-types", `${API}/vehicle/type`, filters);

  const columns = [
    { id: "name", header: "Type", cell: ({ row }) => pick(row.original, "name") },
    { accessorKey: "capacity", header: "Capacity" },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.status === "active" ? "green" : "gray"}>
          {row.original.status}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Vehicle Types"
        columns={columns}
        {...list.tableProps}
        queryKey="vehicle-types"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/vehicle/type` : undefined}
        onAdd={perms.add ? () => navigate("/vehicle-types/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/vehicle-types/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
