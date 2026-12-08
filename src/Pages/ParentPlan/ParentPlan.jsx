import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { API } from "@/config/api";

// Parent plans CRUD (contract 5.3)
export default function ParentPlan() {
  const navigate = useNavigate();
  const perms = usePermissions("parent-plans");
  const list = usePaginatedList("parent-plans", `${API}/parent-plans`);

  const columns = [
    {
      id: "name",
      header: "Plan",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-800">{row.original.name}</div>
          <div className="text-xs text-slate-400 line-clamp-1 max-w-xs">
            {row.original.description}
          </div>
        </div>
      ),
    },
    { accessorKey: "price", header: "Price" },
    {
      id: "durationDays",
      header: "Duration",
      cell: ({ row }) => `${row.original.durationDays} days`,
    },
    {
      id: "features",
      header: "Includes",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          {row.original.includesFinancial && <StatusBadge tone="blue">Financial</StatusBadge>}
          {row.original.includesTracking && <StatusBadge tone="amber">Tracking</StatusBadge>}
          {!row.original.includesFinancial && !row.original.includesTracking && (
            <span className="text-slate-400">–</span>
          )}
        </div>
      ),
    },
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
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Parent Plans"
        columns={columns}
        {...list.tableProps}
        queryKey="parent-plans"
        actions={perms.edit || perms.del}
        editApiUrl={perms.edit ? `${API}/parent-plans` : undefined}
        deleteApiUrl={perms.del ? `${API}/parent-plans` : undefined}
        onAdd={perms.add ? () => navigate("/parent-plans/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/parent-plans/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
