import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, Search, Trash2 } from "lucide-react";
import { API } from "@/config/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DeleteDialog from "@/components/DeleteDialog";
import LoadingSpinner from "@/components/LoadingSpinner";
import PageTitle from "@/components/PageTitle";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { useUpdate } from "@/hooks/useUpdate";

// Parent plans CRUD (contract 5.3)
export default function ParentPlan() {
  const navigate = useNavigate();
  const perms = usePermissions("parent-plans");
  const list = usePaginatedList("parent-plans", `${API}/parent-plans`);
  const update = useUpdate(`${API}/parent-plans`, "parent-plans");
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const pagination = list.serverPagination;

  return (
    <div className="container mx-auto space-y-6 py-10">
      <PageTitle
        title="Parent Plans"
        subtitle={
          typeof pagination?.total === "number"
            ? `${pagination.total.toLocaleString()} parent plans`
            : "Manage parent plans"
        }
      >
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(event) => {
              const value = event.target.value;
              setSearch(value);
              list.tableProps.onSearch(value);
            }}
            className="h-10 rounded-xl pl-9"
          />
        </div>
      </PageTitle>

      {list.isLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <LoadingSpinner className="h-6 w-6 text-primary" />
        </div>
      ) : list.rows.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.rows.map((plan) => (
            <Card
              key={plan.id}
              className="group relative border border-border/50 bg-card transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg"
            >
              <div className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
              <CardHeader className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <CardTitle className="text-lg font-bold">{plan.name}</CardTitle>
                  {plan.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {plan.description}
                    </p>
                  )}
                </div>
                {(perms.edit || perms.del) && (
                  <div className="flex shrink-0 items-center gap-1">
                    {perms.edit && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${plan.name}`}
                        onClick={() => navigate(`/parent-plans/edit/${plan.id}`)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {perms.del && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${plan.name}`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteId(plan.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground">Price</p>
                    <p className="mt-1 text-lg font-semibold">{plan.price ?? "—"}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground">Duration</p>
                    <p className="mt-1 text-lg font-semibold">
                      {plan.durationDays ?? "—"} days
                    </p>
                  </div>
                </div>
                <div className="flex min-h-6 flex-wrap items-center gap-1.5">
                  {plan.includesFinancial && <StatusBadge tone="blue">Financial</StatusBadge>}
                  {plan.includesTracking && <StatusBadge tone="amber">Tracking</StatusBadge>}
                  {!plan.includesFinancial && !plan.includesTracking && (
                    <span className="text-sm text-muted-foreground">No included features</span>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-border/60 pt-3">
                  <span className="text-xs font-medium text-muted-foreground">Status</span>
                  <div className="flex items-center gap-2">
                    {perms.edit && (
                      <Switch
                        checked={plan.status === "active"}
                        disabled={update.isPending}
                        aria-label={`Set ${plan.name} ${plan.status === "active" ? "inactive" : "active"}`}
                        onCheckedChange={(checked) =>
                          update.mutate({
                            id: plan.id,
                            payload: { status: checked ? "active" : "inactive" },
                          })
                        }
                      />
                    )}
                    <StatusBadge tone={plan.status === "active" ? "green" : "gray"}>
                      {plan.status || "—"}
                    </StatusBadge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          No parent plans found
        </div>
      )}

      {pagination?.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={pagination.page <= 1}
            onClick={() => list.tableProps.onPageChange(pagination.page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => list.tableProps.onPageChange(pagination.page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {perms.del && (
        <DeleteDialog
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          apiUrl={`${API}/parent-plans`}
          onSuccessKey="parent-plans"
          id={deleteId}
        />
      )}
    </div>
  );
}
