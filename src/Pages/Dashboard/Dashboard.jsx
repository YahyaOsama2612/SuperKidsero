import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Building2, Bus, UserCheck, UserRound, Users } from "lucide-react";
import api from "@/api/axios";
import PageTitle from "@/components/PageTitle";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePick } from "@/store/useLangStore";
import { unwrap } from "@/lib/response";
import { API } from "@/config/api";

function StatCard({ label, value, icon: Icon, highlight }) {
  return (
    <Card className={highlight ? "border-primary/40 bg-primary/5" : ""}>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <Icon size={20} />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-800">{value ?? "–"}</div>
          <div className="text-xs font-medium text-slate-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const pick = usePick();
  const [range, setRange] = useState({ startDate: "", endDate: "" });
  const params = Object.fromEntries(Object.entries(range).filter(([, v]) => v));

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", params],
    queryFn: async () => unwrap((await api.get(`${API}/dashboard`, { params })).data),
  });
  const d = data?.summary;
  const cities = (d?.cities || []).map((c) => ({ name: pick(c, "cityName"), organizations: c.organizationNum }));

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle title="Dashboard" subtitle="Platform overview">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">From</Label>
          <Input type="date" className="h-10 bg-white" value={range.startDate}
            onChange={(e) => setRange({ ...range, startDate: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">To</Label>
          <Input type="date" className="h-10 bg-white" value={range.endDate}
            onChange={(e) => setRange({ ...range, endDate: e.target.value })} />
        </div>
      </PageTitle>

      {isLoading || !d ? (
        <LoadingSpinner className="py-24" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard highlight label="Organizations" value={d.organizationNum} icon={Building2} />
            <StatCard label="Vehicles" value={d.vehicleNum} icon={Bus} />
            <StatCard label="Drivers" value={d.driverNum} icon={UserRound} />
            <StatCard label="Parents" value={d.parentsNum} icon={UserCheck} />
            <StatCard label="Users" value={d.userNum} icon={Users} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Organizations by city</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              {cities.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">No data for this range.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cities}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: "rgba(245,179,1,0.08)" }} />
                    <Bar dataKey="organizations" name="Organizations" fill="#f5b301" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
