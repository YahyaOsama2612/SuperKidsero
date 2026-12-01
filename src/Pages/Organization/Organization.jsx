import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import ImageCell from "@/components/ImageCell";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { STATUS_OPTIONS } from "@/config/options";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "status", label: "All statuses", type: "select", options: STATUS_OPTIONS },
  { key: "cityId", label: "All cities", type: "select", endpoint: `${API}/city` },
  { key: "orgTypeId", label: "All types", type: "select", endpoint: `${API}/organization/type` },
];

export default function Organization() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("organizations");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("organizations", `${API}/organization`, filters);

  const columns = [
    { id: "logo", header: "", cell: ({ row }) => <ImageCell src={row.original.logo} /> },
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "name") },
    { accessorKey: "email", header: "Email" },
    { id: "city", header: "City", cell: ({ row }) => pick(row.original, "cityName") || "–" },
    { id: "type", header: "Type", cell: ({ row }) => pick(row.original, "orgTypeName") || "–" },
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
        title="Organizations"
        columns={columns}
        {...list.tableProps}
        queryKey="organizations"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/organization` : undefined}
        onAdd={perms.add ? () => navigate("/organizations/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/organizations/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
