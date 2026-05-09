"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { fetchCollectionById } from "../../../../../../lib/api/collections";
import CollectionFormPage from "../../../../../../components/admin/CollectionFormPage";

export default function EditCollectionPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { data: collection, isLoading, isError } = useQuery({
    queryKey: ["collection", id],
    queryFn: () => id ? fetchCollectionById(id) : Promise.reject("No id"),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !collection) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-sm text-muted-foreground font-sans">Collection not found.</p>
      </div>
    );
  }

  return <CollectionFormPage collection={collection} />;
}
