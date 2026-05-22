"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { fetchProductById } from "../../../../../../lib/api/products";
import ProductFormPage from "../../../../../../components/admin/ProductFormPage";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: ["product", id],
    queryFn: () => id ? fetchProductById(id) : Promise.reject("No id"),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center px-2 text-center sm:min-h-[60vh]">
        <p className="text-sm font-sans text-destructive">
          {error instanceof Error ? error.message : "Product not found."}
        </p>
      </div>
    );
  }

  return <ProductFormPage product={product} />;
}
