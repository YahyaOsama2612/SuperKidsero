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
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";

export default function Plan() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("plans");
  const list = usePaginatedList("plans", `${API}/plan`);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const pagination = list.serverPagination;

  return (
    <div className="container mx-auto space-y-6 py-10">
      <PageTitle
        title="Plans"
        subtitle={
          typeof pagination?.total === "number"
            ? `${pagination.total.toLocaleString()} plans`
            : "Manage your plans"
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
                <CardTitle className="min-w-0 text-lg font-bold">
                  {pick(plan, "name")}
                </CardTitle>
                {(perms.edit || perms.del) && (
                  <div className="flex shrink-0 items-center gap-1">
                    {perms.edit && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${pick(plan, "name")}`}
                        onClick={() => navigate(`/plans/edit/${plan.id}`)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {perms.del && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${pick(plan, "name")}`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteId(plan.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Per student</p>
                  <p className="mt-1 text-lg font-semibold">{plan.pricePerStudent ?? "—"}</p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Per vehicle</p>
                  <p className="mt-1 text-lg font-semibold">{plan.pricePerVehicle ?? "—"}</p>
                </div>
                <div className="col-span-2 rounded-xl border border-border/60 p-3">
                  <p className="text-xs font-medium text-muted-foreground">Free allowance</p>
                  <p className="mt-1 text-sm font-semibold">
                    {plan.freeStudentLimit ?? "—"} students
                    <span className="px-2 text-muted-foreground">·</span>
                    {plan.freeVehicleLimit ?? "—"} vehicles
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          No plans found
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
          apiUrl={`${API}/plan`}
          onSuccessKey="plans"
          id={deleteId}
        />
      )}
    </div>
  );
}
