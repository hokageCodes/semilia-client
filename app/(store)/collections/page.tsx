
"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchCollections } from "../../../lib/api/collections";

export default function CollectionsPage() {
  const { data: collections = [], isLoading, isError } = useQuery({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  return (
    <div className="px-4 lg:px-10 py-10 max-w-7xl mx-auto">
      <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-8">Collections</h1>
      {isLoading && <div>Loading collections...</div>}
      {isError && <div>Failed to load collections.</div>}
      {!isLoading && !isError && collections.length === 0 && (
        <div>No collections found.</div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {collections.map((c) => (
          <Link
            key={c._id}
            href={`/collections/${c._id}`}
            className="block border border-border rounded-lg overflow-hidden shadow-card hover:shadow-lg transition-shadow bg-white"
          >
            {c.bannerImage ? (
              <img src={c.bannerImage} alt={c.name} className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-48 bg-muted flex items-center justify-center text-muted-foreground">No Image</div>
            )}
            <div className="p-4">
              <h2 className="font-heading text-xl font-bold mb-2">{c.name}</h2>
              {c.description && <p className="text-sm text-muted-foreground mb-2">{c.description}</p>}
              {c.season && <span className="text-xs text-secondary/60">{c.season}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
