import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { RotateCcw } from "lucide-react";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/usePermissions";
import { unwrap } from "@/lib/response";
import { errorMessage } from "@/lib/errors";
import { API } from "@/config/api";

const SETTINGS_URL = `${API}/settings`;
const QUERY_KEY = "invoice-settings";

// Singleton resource with no id (contract 1.9): GET / POST / PUT / DELETE on /settings.
// Organizations with their own dates override these global defaults.
export default function InvoiceSettings() {
  const queryClient = useQueryClient();
  const perms = usePermissions("settings");

  const { data: settings, isLoading } = useQuery({
    queryKey: [QUERY_KEY],
    queryFn: async () => {
      try {
        const d = unwrap((await api.get(SETTINGS_URL)).data);
        return d && Object.keys(d).length ? d : null;
      } catch (error) {
        if (error?.response?.status === 404) return null; // not created yet
        throw error;
      }
    },
  });

  const resetMutation = useMutation({
    mutationFn: () => api.delete(SETTINGS_URL),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      toast.success("Reset to defaults");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const exists = !!settings;
  const fields = [
    { name: "cuttingDate", label: "Cutting date", type: "date" },
    { name: "dueDuration", label: "Due duration (days)", type: "number" },
    { name: "collectDate", label: "Collect date", type: "date" },
  ];

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto py-10 max-w-3xl space-y-4">
      <AddPage
        key={exists ? "edit" : "create"}
        title="invoice settings"
        apiUrl={SETTINGS_URL}
        queryKey={QUERY_KEY}
        method={exists ? "PUT" : "POST"}
        bypassIdInEdit // PUT /settings (no id)
        fields={fields}
        initialData={settings}
        transformPayload={(data) => ({
          cuttingDate: data.cuttingDate || null,
          collectDate: data.collectDate || null,
          dueDuration: Number.isNaN(data.dueDuration) ? null : data.dueDuration,
        })}
      />
      {exists && perms.del && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            className="gap-2 text-red-600 hover:text-red-700"
            disabled={resetMutation.isPending}
            onClick={() => resetMutation.mutate()}
          >
            <RotateCcw className="h-4 w-4" /> Reset to defaults
          </Button>
        </div>
      )}
    </div>
  );
}
