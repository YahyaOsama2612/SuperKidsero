import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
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
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { errorMessage } from "@/lib/errors";
import { API } from "@/config/api";

const STATUS_TONE = {
  pending: "amber",
  approved: "green",
  rejected: "red",
};

const filtersConfig = [
  {
    key: "organizationId",
    label: "All organizations",
    type: "select",
    endpoint: `${API}/organization`,
  },
];

// Payout requests (contract 5.4)
export default function Payouts() {
  const queryClient = useQueryClient();
  const perms = usePermissions("payouts");
  const [status, setStatus] = useState("pending");
  const [organizationId, setOrganizationId] = useState("");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const filters = { status, organizationId };
  const list = usePaginatedList("payouts", `${API}/payouts`, filters);

  const approveMutation = useMutation({
    mutationFn: async (id) => {
      await api.post(`${API}/payouts/${id}/approve`);
    },
    onSuccess: () => {
      toast.success("Payout approved");
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, reason }) => {
      await api.post(`${API}/payouts/${id}/reject`, { reason });
    },
    onSuccess: () => {
      toast.success("Payout rejected");
      setRejectTarget(null);
      setRejectReason("");
      queryClient.invalidateQueries({ queryKey: ["payouts"] });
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
      id: "organization",
      header: "Organization",
      cell: ({ row }) => row.original.organization?.name || "–",
    },
    {
      id: "department",
      header: "Financial Department",
      cell: ({ row }) => {
        const fd = row.original.financialDepartment;
        if (!fd) return "–";
        return (
          <div className="flex items-center gap-1.5">
            <span>{fd.name}</span>
            {fd.isOutsource && <StatusBadge tone="blue">Outsource</StatusBadge>}
          </div>
        );
      },
    },
    {
      id: "requestedBy",
      header: "Requested By",
      cell: ({ row }) => (
        <span className="capitalize text-slate-600">{row.original.requestedBy}</span>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-semibold text-slate-800">{row.original.amount}</span>
      ),
    },
    {
      id: "note",
      header: "Note",
      cell: ({ row }) => (
        <span className="text-slate-500 text-xs">{row.original.note || "–"}</span>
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
      header: "Requested At",
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleDateString()
          : "–",
    },
    {
      id: "decision",
      header: "Decision",
      cell: ({ row }) => {
        const item = row.original;
        if (item.status === "pending") {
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
        return (
          <div className="text-xs text-slate-500 space-y-0.5">
            {item.decidedAt && <div>{new Date(item.decidedAt).toLocaleDateString()}</div>}
            {item.rejectReason && (
              <div className="text-red-600 max-w-xs truncate" title={item.rejectReason}>
                {item.rejectReason}
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <Tabs value={status} onValueChange={setStatus}>
        <TabsList className="grid h-11 w-full grid-cols-3 sm:w-[min(100%,32rem)]">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
      </Tabs>
      <TableFilters
        filters={filtersConfig}
        value={{ organizationId }}
        onChange={(value) => setOrganizationId(value.organizationId || "")}
      />
      <GenericDataTable
        title="Payout Requests"
        columns={columns}
        {...list.tableProps}
        queryKey="payouts"
        actions={false}
      />

      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject payout request</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting this payout of{" "}
              <span className="font-semibold text-slate-800">{rejectTarget?.amount}</span>{" "}
              for {rejectTarget?.financialDepartment?.name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRejectSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reject-reason">
                Reason <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="reject-reason"
                placeholder="e.g. Amount does not match the sales report"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
              >
                Reject Payout
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
