/**
 * Same layout as the Featured card ribbon — solid pill, high contrast — for sold-out state.
 */
export function SoldOutBanner({
  preorder,
  className = "",
}: {
  preorder?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-block px-3 py-1.5 sm:px-3.5 sm:py-2 bg-red-600 text-white text-[11px] sm:text-sm font-bold font-sans uppercase tracking-widest shadow-sm ${className}`.trim()}
    >
      Sold out
      {preorder ? " · Pre-order" : ""}
    </span>
  );
}
