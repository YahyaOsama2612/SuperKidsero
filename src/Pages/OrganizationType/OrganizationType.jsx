import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { API } from "@/config/api";

export default function OrganizationType() {
  const navigate = useNavigate();
  const perms = usePermissions("organization-types");
  const list = usePaginatedList("organization-types", `${API}/organization/type`);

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
        title="Organization Types"
        columns={columns}
        {...list.tableProps}
        queryKey="organization-types"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/organization/type` : undefined}
        onAdd={perms.add ? () => navigate("/organization-types/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/organization-types/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
