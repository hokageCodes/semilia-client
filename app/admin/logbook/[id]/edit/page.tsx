"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { fetchEntryById } from "../../../../../lib/api/logbook";
import LogbookFormPage from "../../../../../components/admin/LogbookFormPage";

export default function EditLogbookEntryPage() {
  const { id } = useParams<{ id: string }>();

  const { data: entry, isLoading, isError } = useQuery({
    queryKey: ["logbook-entry", id],
    queryFn: () => fetchEntryById(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !entry) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-muted-foreground font-sans">Entry not found.</p>
      </div>
    );
  }

  return <LogbookFormPage entry={entry} />;
}
