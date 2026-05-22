"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { fetchEntryById } from "../../../../../../lib/api/logbook";
import LogbookFormPage from "../../../../../../components/admin/LogbookFormPage";

export default function EditLogbookEntryPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { data: entry, isLoading, isError, error } = useQuery({
    queryKey: ["logbook-entry", id],
    queryFn: () => id ? fetchEntryById(id) : Promise.reject("No id"),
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
      <div className="flex min-h-[40vh] flex-col items-center justify-center px-2 text-center sm:min-h-[60vh]">
        <p className="text-sm font-sans text-destructive">
          {error instanceof Error ? error.message : "Entry not found."}
        </p>
      </div>
    );
  }

  return <LogbookFormPage entry={entry} />;
}
