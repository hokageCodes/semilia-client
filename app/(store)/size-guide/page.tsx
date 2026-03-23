export const metadata = {
  title: "Size Guide",
  description: "Find your perfect fit with the Semilia size guide. Women's and men's sizing charts for dresses, tops, co-ords, and more.",
};

const WOMENS = [
  { size: "XS", bust: "80–84", waist: "62–66", hips: "88–92" },
  { size: "S",  bust: "84–88", waist: "66–70", hips: "92–96" },
  { size: "M",  bust: "88–93", waist: "70–75", hips: "96–101" },
  { size: "L",  bust: "93–98", waist: "75–80", hips: "101–106" },
  { size: "XL", bust: "98–104", waist: "80–86", hips: "106–112" },
  { size: "XXL", bust: "104–110", waist: "86–92", hips: "112–118" },
];

const MENS = [
  { size: "XS", chest: "84–88", waist: "70–74" },
  { size: "S",  chest: "88–92", waist: "74–78" },
  { size: "M",  chest: "92–96", waist: "78–82" },
  { size: "L",  chest: "96–100", waist: "82–86" },
  { size: "XL", chest: "100–104", waist: "86–90" },
  { size: "XXL", chest: "104–110", waist: "90–96" },
];

export default function SizeGuidePage() {
  return (
    <div className="min-h-[70vh] max-w-3xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Fit Guide
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Size Guide
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-sm text-secondary/60">All measurements are in centimetres (cm).</p>
      </div>

      {/* Women */}
      <div className="mb-12">
        <h2 className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 mb-4">Women</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-secondary/10">
                <th className="text-left py-3 pr-6 font-semibold text-secondary text-[10px] uppercase tracking-widest">Size</th>
                <th className="text-left py-3 pr-6 font-semibold text-secondary text-[10px] uppercase tracking-widest">Bust</th>
                <th className="text-left py-3 pr-6 font-semibold text-secondary text-[10px] uppercase tracking-widest">Waist</th>
                <th className="text-left py-3 font-semibold text-secondary text-[10px] uppercase tracking-widest">Hips</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/5">
              {WOMENS.map((row) => (
                <tr key={row.size}>
                  <td className="py-3 pr-6 text-secondary font-medium">{row.size}</td>
                  <td className="py-3 pr-6 text-secondary/60">{row.bust}</td>
                  <td className="py-3 pr-6 text-secondary/60">{row.waist}</td>
                  <td className="py-3 text-secondary/60">{row.hips}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Men */}
      <div>
        <h2 className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 mb-4">Men</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-secondary/10">
                <th className="text-left py-3 pr-6 font-semibold text-secondary text-[10px] uppercase tracking-widest">Size</th>
                <th className="text-left py-3 pr-6 font-semibold text-secondary text-[10px] uppercase tracking-widest">Chest</th>
                <th className="text-left py-3 font-semibold text-secondary text-[10px] uppercase tracking-widest">Waist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary/5">
              {MENS.map((row) => (
                <tr key={row.size}>
                  <td className="py-3 pr-6 text-secondary font-medium">{row.size}</td>
                  <td className="py-3 pr-6 text-secondary/60">{row.chest}</td>
                  <td className="py-3 text-secondary/60">{row.waist}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-10 font-sans text-xs text-secondary/40">
        If you are between sizes, we recommend sizing up. For further assistance, contact us at hello@semilia.com.
      </p>
    </div>
  );
}
