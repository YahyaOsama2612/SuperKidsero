import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import ImageCell from "@/components/ImageCell";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SelectBox from "@/components/SelectBox";
import { usePermissions } from "@/hooks/usePermissions";
import { errorMessage } from "@/lib/errors";
import { API } from "@/config/api";

export default function Subscribers() {
  const queryClient = useQueryClient();
  const perms = usePermissions("subscribers");
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState("");

  const subscribersQuery = useQuery({
    queryKey: ["subscribers"],
    queryFn: async () => {
      const response = await api.get(`${API}/subscribers`);
      return response.data.data;
    },
  });

  const plansQuery = useQuery({
    queryKey: ["subscriber-plans"],
    queryFn: async () => {
      const response = await api.get(`${API}/subscribers/plans`);
      return response.data.data;
    },
    enabled: !!assignTarget,
  });

  const assignPlanMutation = useMutation({
    mutationFn: ({ organizationId, planId }) =>
      api.post(`${API}/subscribers/assign-plan`, { organizationId, planId }),
    onSuccess: () => {
      toast.success("Plan assigned successfully");
      queryClient.invalidateQueries({ queryKey: ["subscribers"] });
      setAssignTarget(null);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const data = subscribersQuery.data;
  const rows = [
    ...(data?.subscribers || []),
    ...(data?.organizationsWithoutPlan || []).map((organization) => ({
      ...organization,
      plan: null,
    })),
  ];

  const columns = [
    {
      id: "logo",
      header: "Logo",
      cell: ({ row }) => <ImageCell src={row.original.logo} />,
    },
    {
      accessorKey: "name",
      header: "Organization",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-800">{row.original.name}</div>
          {row.original.nameAr && (
            <div className="text-xs text-slate-400" dir="rtl">
              {row.original.nameAr}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "contact",
      header: "Contact",
      accessorFn: (row) => `${row.email || ""} ${row.phone || ""}`,
      cell: ({ row }) => (
        <div>
          <div>{row.original.email || "–"}</div>
          <div className="text-xs text-slate-400">{row.original.phone || "–"}</div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.status === "active" ? "green" : "gray"}>
          {row.original.status === "inActive" ? "Inactive" : row.original.status}
        </StatusBadge>
      ),
    },
    {
      id: "plan",
      header: "Plan",
      accessorFn: (row) => row.plan?.name || "No plan",
      cell: ({ row }) =>
        row.original.plan ? (
          <div className="space-y-1">
            <StatusBadge tone="blue">{row.original.plan.name}</StatusBadge>
            <div className="text-xs text-slate-400">
              {row.original.plan.pricePerStudent} / student ·{" "}
              {row.original.plan.pricePerVehicle} / vehicle
            </div>
          </div>
        ) : (
          <StatusBadge tone="gray">No plan</StatusBadge>
        ),
    },
    ...(perms.edit
      ? [
          {
            id: "assignPlan",
            header: "Plan actions",
            cell: ({ row }) => (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedPlanId(row.original.plan?.id || "");
                  setAssignTarget(row.original);
                }}
              >
                {row.original.plan ? "Change plan" : "Assign plan"}
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="container mx-auto space-y-6 py-10">
      {subscribersQuery.isError && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
          Could not load subscribers: {errorMessage(subscribersQuery.error)}
        </p>
      )}
      <GenericDataTable
        title="Subscribers"
        columns={columns}
        data={rows}
        isLoading={subscribersQuery.isLoading}
        actions={false}
        sortByDate={false}
      />

      <Dialog
        open={!!assignTarget}
        onOpenChange={(open) => {
          if (!open) setAssignTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {assignTarget?.plan ? "Change plan" : "Assign plan"}
            </DialogTitle>
            <DialogDescription>
              Choose a plan for {assignTarget?.name}.
            </DialogDescription>
          </DialogHeader>
          {plansQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Could not load plans: {errorMessage(plansQuery.error)}
            </p>
          ) : (
            <SelectBox
              value={selectedPlanId}
              onChange={setSelectedPlanId}
              options={(plansQuery.data || []).map((plan) => ({
                value: plan.id,
                label: plan.name,
              }))}
              placeholder={plansQuery.isLoading ? "Loading plans..." : "Select a plan"}
              disabled={plansQuery.isLoading || assignPlanMutation.isPending}
            />
          )}
          <DialogFooter>
            <Button
              type="button"
              disabled={
                !selectedPlanId ||
                plansQuery.isLoading ||
                plansQuery.isError ||
                assignPlanMutation.isPending
              }
              onClick={() => {
                if (!assignTarget || !selectedPlanId) return;
                assignPlanMutation.mutate({
                  organizationId: assignTarget.id,
                  planId: selectedPlanId,
                });
              }}
            >
              {assignPlanMutation.isPending ? "Saving..." : "Save plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
