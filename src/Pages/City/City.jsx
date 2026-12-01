import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "countryId", label: "All countries", type: "select", endpoint: `${API}/country` },
];

export default function City() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("cities");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("cities", `${API}/city`, filters);

  const columns = [
    { id: "name", header: "City", cell: ({ row }) => pick(row.original, "name") },
    { id: "country", header: "Country", cell: ({ row }) => pick(row.original, "countryName") || "–" },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Cities"
        columns={columns}
        {...list.tableProps}
        queryKey="cities"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/city` : undefined}
        onAdd={perms.add ? () => navigate("/cities/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/cities/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
