import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, FilePlus2 } from "lucide-react";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import PageTitle from "@/components/PageTitle";
import SelectBox from "@/components/SelectBox";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOptions } from "@/hooks/useOptions";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { unwrap } from "@/lib/response";
import { errorMessage } from "@/lib/errors";
import { API } from "@/config/api";

// Super admin invoices (contract 1.10): per organization and date range
export default function Invoices() {
  const pick = usePick();
  const queryClient = useQueryClient();
  const perms = usePermissions("invoices");
  const { options: orgs } = useOptions(`${API}/organization`);

  const [form, setForm] = useState({ orgId: "", startDate: "", endDate: "" });
  const [submitted, setSubmitted] = useState(null); // the range being shown
  const ready = !!(form.orgId && form.startDate && form.endDate);

  const { data: rows = [], isFetching } = useQuery({
    queryKey: ["invoices", submitted],
    queryFn: async () => {
      const { orgId, startDate, endDate } = submitted;
      const res = await api.get(`${API}/organization/invoice/${orgId}`, {
        params: { startDate, endDate },
      });
      const d = unwrap(res.data);
      return Array.isArray(d) ? d : d ? [d] : [];
    },
    enabled: !!submitted,
  });

  const generate = useMutation({
    mutationFn: async () => {
      const { orgId, startDate, endDate } = form;
      const res = await api.post(
        `${API}/organization/generate-invoice/${orgId}?startDate=${startDate}&endDate=${endDate}`,
      );
      return unwrap(res.data);
    },
    onSuccess: () => {
      toast.success("Invoice generated");
      setSubmitted({ ...form });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const columns = [
    { accessorKey: "invoiceNum", header: "Invoice" },
    { id: "org", header: "Organization", cell: ({ row }) => pick(row.original, "orgName") },
    { id: "period", header: "Period", cell: ({ row }) => `${row.original.startDate} to ${row.original.endDate}` },
    { id: "students", header: "Students", cell: ({ row }) => row.original.summary?.totalStudents ?? "–" },
    { id: "vehicles", header: "Vehicles", cell: ({ row }) => row.original.summary?.totalVehicles ?? "–" },
    { accessorKey: "cash", header: "Total" },
    { accessorKey: "remainingCash", header: "Remaining" },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.paidStatus === "paid" ? "green" : "amber"}>
          {row.original.paidStatus}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle title="Invoices" subtitle="Choose an organization and a date range" />

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="w-full sm:w-64 space-y-1">
          <Label className="text-xs text-slate-500">Organization</Label>
          <SelectBox
            placeholder="Select organization"
            options={orgs}
            value={form.orgId}
            onChange={(v) => setForm({ ...form, orgId: v })}
          />
        </div>
        <div className="w-full sm:w-44 space-y-1">
          <Label className="text-xs text-slate-500">From</Label>
          <Input type="date" className="h-10 bg-white" value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div className="w-full sm:w-44 space-y-1">
          <Label className="text-xs text-slate-500">To</Label>
          <Input type="date" className="h-10 bg-white" value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <Button className="h-10 gap-2" disabled={!ready || isFetching} onClick={() => setSubmitted({ ...form })}>
          <Eye className="h-4 w-4" /> View invoices
        </Button>
        {perms.add && (
          <Button variant="outline" className="h-10 gap-2" disabled={!ready || generate.isPending}
            onClick={() => generate.mutate()}>
            <FilePlus2 className="h-4 w-4" /> {generate.isPending ? "Generating..." : "Generate invoice"}
          </Button>
        )}
      </div>

      {submitted ? (
        <GenericDataTable
          title="Results"
          columns={columns}
          data={rows}
          isLoading={isFetching}
          actions={false}
          sortByDate={false}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm text-slate-400">
          Choose an organization and a date range to see invoices.
        </div>
      )}
    </div>
  );
}
