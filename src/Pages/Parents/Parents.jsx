import { useState } from "react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import ImageCell from "@/components/ImageCell";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { API } from "@/config/api";

const filtersConfig = [
  {
    key: "hasActivePlan",
    label: "All subscription states",
    type: "select",
    options: [
      { value: "true", label: "Active plan" },
      { value: "false", label: "No active plan" },
    ],
  },
];

// Read-only parents list (contract 5.2)
export default function Parents() {
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("parents", `${API}/parents`, filters);

  const columns = [
    { id: "image", header: "Photo", cell: ({ row }) => <ImageCell src={row.original.image} /> },
    {
      id: "name",
      header: "Parent",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-800">{row.original.name}</div>
          <div className="text-xs text-slate-400">{row.original.phone}</div>
        </div>
      ),
    },
    {
      id: "children",
      header: "Children",
      cell: ({ row }) => {
        const kids = row.original.children || [];
        if (!kids.length) return <span className="text-slate-400">–</span>;
        return (
          <div className="space-y-1">
            {kids.map((c) => (
              <div key={c.id} className="text-xs">
                <span className="font-medium text-slate-700">{c.name}</span>{" "}
                <span className="font-mono text-slate-400">({c.studentCode})</span>
                {c.organizationName && (
                  <span className="text-slate-500"> · {c.organizationName}</span>
                )}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      id: "subscription",
      header: "Subscription",
      cell: ({ row }) => {
        const sub = row.original.subscription;
        if (!sub) return <StatusBadge tone="gray">No active plan</StatusBadge>;
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <StatusBadge tone={sub.status === "active" ? "green" : "gray"}>
                {sub.planName}
              </StatusBadge>
              {sub.includesFinancial && <StatusBadge tone="blue">Financial</StatusBadge>}
              {sub.includesTracking && <StatusBadge tone="amber">Tracking</StatusBadge>}
            </div>
            <div className="text-xs text-slate-400">
              {sub.startDate} → {sub.endDate}
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Parents"
        columns={columns}
        {...list.tableProps}
        queryKey="parents"
        actions={false}
      />
    </div>
  );
}
