import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function Plan() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("plans");
  const list = usePaginatedList("plans", `${API}/plan`);

  const columns = [
    { id: "name", header: "Plan", cell: ({ row }) => pick(row.original, "name") },
    { accessorKey: "pricePerStudent", header: "Per student" },
    { accessorKey: "pricePerVehicle", header: "Per vehicle" },
    {
      id: "free",
      header: "Free (students / vehicles)",
      cell: ({ row }) => `${row.original.freeStudentLimit} / ${row.original.freeVehicleLimit}`,
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Plans"
        columns={columns}
        {...list.tableProps}
        queryKey="plans"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/plan` : undefined}
        onAdd={perms.add ? () => navigate("/plans/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/plans/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
