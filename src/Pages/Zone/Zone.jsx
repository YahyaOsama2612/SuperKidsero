import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "cityId", label: "All cities", type: "select", endpoint: `${API}/city` },
];

export default function Zone() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("zones");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("zones", `${API}/zones`, filters);

  const columns = [
    { id: "name", header: "Zone", cell: ({ row }) => pick(row.original, "name") },
    { id: "city", header: "City", cell: ({ row }) => pick(row.original, "cityName") || "–" },
    { id: "type", header: "Type", cell: ({ row }) => <StatusBadge tone="blue">{row.original.zoneType}</StatusBadge> },
    {
      id: "coverage",
      header: "Coverage",
      cell: ({ row }) =>
        row.original.zoneType === "circle"
          ? `${row.original.coverageAreaRadius} m radius`
          : `${row.original.points?.length || 0} points`,
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Zones"
        columns={columns}
        {...list.tableProps}
        queryKey="zones"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/zones` : undefined}
        onAdd={perms.add ? () => navigate("/zones/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/zones/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
