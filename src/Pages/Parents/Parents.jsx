import { useState } from "react";
import { Eye } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import ImageCell from "@/components/ImageCell";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  const [childrenParent, setChildrenParent] = useState(null);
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
      id: "wallet",
      header: "Wallet balance",
      cell: ({ row }) => row.original.wallet?.amount ?? "–",
    },
    {
      id: "children",
      header: "Children",
      cell: ({ row }) => {
        const kids = row.original.children || [];
        return (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`View children of ${row.original.name}`}
            onClick={() => setChildrenParent(row.original)}
          >
            <Eye className="h-4 w-4" />
            View ({kids.length})
          </Button>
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
      <Dialog
        open={!!childrenParent}
        onOpenChange={(open) => {
          if (!open) setChildrenParent(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Children of {childrenParent?.name}</DialogTitle>
            <DialogDescription>
              Child names, wallet balances, and organizations.
            </DialogDescription>
          </DialogHeader>
          {childrenParent?.children?.length ? (
            <div className="space-y-3">
              {childrenParent.children.map((child) => (
                <div
                  key={child.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-border/60 p-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium">{child.name}</p>
                    {child.organizationName && (
                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        {child.organizationName}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-muted-foreground">Wallet balance</p>
                    <p className="mt-1 font-semibold">
                      {child.walletBalance ?? "–"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No children listed for this parent.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
