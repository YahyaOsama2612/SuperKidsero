import { useState } from "react";
import GenericDataTable from "@/components/GenericDataTable";
import ImageCell from "@/components/ImageCell";
import TableFilters from "@/components/TableFilters";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const filtersConfig = [
  {
    key: "organizationId",
    label: "All organizations",
    type: "select",
    endpoint: `${API}/organization`,
  },
];

export default function Students() {
  const [filters, setFilters] = useState({});
  const pick = usePick();
  const list = usePaginatedList("students", `${API}/students`, filters, 20);

  const columns = [
    {
      id: "image",
      header: "Photo",
      cell: ({ row }) => <ImageCell src={row.original.studentImage} />,
    },
    {
      id: "student",
      header: "Student",
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-slate-800">{row.original.name}</div>
          <div className="text-xs text-slate-400">{row.original.studentCode}</div>
        </div>
      ),
    },
    { accessorKey: "grade", header: "Grade" },
    { accessorKey: "classroom", header: "Classroom" },
    { accessorKey: "parentNum", header: "Parent phone" },
    {
      id: "zone",
      header: "Zone",
      cell: ({ row }) => pick(row.original, "zoneName") || "–",
    },
    {
      id: "organization",
      header: "Organization",
      cell: ({ row }) =>
        pick(row.original, "organizationName") ||
        pick(row.original.organization, "name") ||
        "–",
    },
    {
      accessorKey: "walletBalance",
      header: "Wallet balance",
      cell: ({ row }) => row.original.walletBalance ?? "–",
    },
  ];

  return (
    <div className="container mx-auto space-y-6 py-10">
      <TableFilters
        filters={filtersConfig}
        value={filters}
        onChange={setFilters}
      />
      <GenericDataTable
        title="Students"
        columns={columns}
        {...list.tableProps}
        queryKey="students"
        actions={false}
      />
    </div>
  );
}
