import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, ExternalLink, X } from "lucide-react";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageTitle from "@/components/PageTitle";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { errorMessage } from "@/lib/errors";
import { PARENT_PAYMENT_STATUSES, PAYMENT_METHOD_TYPES } from "@/config/options";
import { API } from "@/config/api";

const STATUS_TONE = {
  pending: "amber",
  processing: "blue",
  approved: "green",
  paid: "green",
  rejected: "red",
  failed: "red",
};

const filtersConfig = [
  { key: "type", label: "All method types", type: "select", options: PAYMENT_METHOD_TYPES },
];

const formatDate = (d) => (d ? new Date(d).toLocaleString() : "–");

// Parent plan payments (contract 11.5). Only manual payments in pending can be
// approved or rejected; integration payments are settled by the gateway callback.
export default function ParentPayments() {
  const queryClient = useQueryClient();
  const perms = usePermissions("parent-payments");
  const [status, setStatus] = useState("pending");
  const [type, setType] = useState("");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const filters = { status: status === "all" ? "" : status, type };
  const list = usePaginatedList("parent-payments", `${API}/parent-payments`, filters);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["parent-payments"] });

  const approveMutation = useMutation({
    mutationFn: (id) => api.post(`${API}/parent-payments/${id}/approve`),
    onSuccess: () => {
      toast.success("Payment approved. The subscription has started.");
      refresh();
    },
    // 409: not a pending manual payment, or the parent already has an active subscription
    onError: (err) => toast.error(errorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => api.post(`${API}/parent-payments/${id}/reject`, { reason }),
    onSuccess: () => {
      toast.success("Payment rejected");
      setRejectTarget(null);
      setRejectReason("");
      refresh();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const handleRejectSubmit = (e) => {
    e.preventDefault();
    const reason = rejectReason.trim();
    if (!reason || !rejectTarget) return;
    rejectMutation.mutate({ id: rejectTarget.id, reason });
  };

  const columns = [
    {
      id: "parent",
      header: "Parent",
      cell: ({ row }) => {
        const p = row.original.parent;
        if (!p) return "–";
        return (
          <div>
            <div className="font-medium text-slate-800">{p.name}</div>
            <div className="text-xs text-slate-400" dir="ltr">{p.phone}</div>
          </div>
        );
      },
    },
    {
      id: "plan",
      header: "Plan",
      cell: ({ row }) => row.original.parentPlan?.name || "–",
    },
    {
      id: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-semibold text-slate-800">{row.original.amount}</span>
      ),
    },
    {
      id: "method",
      header: "Method",
      cell: ({ row }) => {
        const m = row.original.paymentMethod;
        if (!m) return "–";
        return (
          <div className="flex items-center gap-1.5">
            <span>{m.name}</span>
            <StatusBadge tone={m.type === "integration" ? "blue" : "gray"}>{m.type}</StatusBadge>
          </div>
        );
      },
    },
    {
      id: "receipt",
      header: "Receipt",
      cell: ({ row }) =>
        row.original.receipt ? (
          <a
            href={row.original.receipt}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            View <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="text-slate-400">–</span>
        ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={STATUS_TONE[row.original.status] || "gray"}>
          {row.original.status}
        </StatusBadge>
      ),
    },
    {
      id: "createdAt",
      header: "Created At",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: "decision",
      header: "Decision",
      cell: ({ row }) => {
        const item = row.original;
        const canDecide = item.status === "pending" && item.paymentMethod?.type === "manual";
        if (canDecide) {
          if (!perms.edit) return <span className="text-slate-400">Pending</span>;
          return (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={approveMutation.isPending}
                onClick={() => approveMutation.mutate(item.id)}
                className="h-8 gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Check className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setRejectTarget(item);
                  setRejectReason("");
                }}
                className="h-8 gap-1 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
            </div>
          );
        }
        if (item.status === "processing") {
          return <span className="text-xs text-slate-500">Waiting for gateway</span>;
        }
        return (
          <div className="text-xs text-slate-500 space-y-0.5">
            {item.decidedAt && <div>{formatDate(item.decidedAt)}</div>}
            {item.rejectReason && (
              <div className="text-red-600 max-w-xs truncate" title={item.rejectReason}>
                {item.rejectReason}
              </div>
            )}
            {!item.decidedAt && !item.rejectReason && "–"}
          </div>
        );
      },
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle title="Parent Payments" />
      <Tabs value={status} onValueChange={setStatus}>
        <TabsList
          variant="line"
          className="w-full justify-start overflow-x-auto"
        >
          <TabsTrigger value="all" className="min-w-max flex-none px-3">
            All
          </TabsTrigger>
          {PARENT_PAYMENT_STATUSES.map((option) => (
            <TabsTrigger
              key={option.value}
              value={option.value}
              className="min-w-max flex-none px-3"
            >
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <TableFilters
        filters={filtersConfig}
        value={{ type }}
        onChange={(value) => setType(value.type || "")}
      />
      <GenericDataTable
        title={null}
        columns={columns}
        {...list.tableProps}
        queryKey="parent-payments"
        actions={false}
      />

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject payment</DialogTitle>
            <DialogDescription>
              Reject the payment of{" "}
              <span className="font-semibold text-slate-800">{rejectTarget?.amount}</span> from{" "}
              {rejectTarget?.parent?.name} for the {rejectTarget?.parentPlan?.name} plan. No
              subscription will be created.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reject-reason">
                Reason <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="reject-reason"
                placeholder="e.g. Receipt is unreadable"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
              >
                Reject Payment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
