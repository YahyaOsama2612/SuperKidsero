import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { API } from "@/config/api";

export default function Country() {
  const navigate = useNavigate();
  const perms = usePermissions("countries");
  const list = usePaginatedList("countries", `${API}/country`);

  const columns = [
    { accessorKey: "name", header: "Name" },
    {
      accessorKey: "nameAr",
      header: "Arabic name",
      cell: ({ row }) => <span dir="rtl">{row.original.nameAr || "–"}</span>,
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Countries"
        columns={columns}
        {...list.tableProps}
        queryKey="countries"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/country` : undefined}
        onAdd={perms.add ? () => navigate("/countries/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/countries/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
