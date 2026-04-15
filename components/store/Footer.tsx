import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, Phone } from "lucide-react";
// Removed FaWhatsapp, using Phone from lucide-react

const LINKS = {
  Shop: [
    { label: "New In", href: "/new-in" },
    { label: "Women", href: "/products?category=Women" },
    { label: "Men", href: "/products?category=Men" },
    { label: "Kids", href: "/products?category=Kids" },
  ],
  Help: [
    { label: "Track Order", href: "/track-order" },
    { label: "Returns & Exchanges", href: "/returns" },
    { label: "Shipping Info", href: "/shipping" },
    { label: "Size Guide", href: "/size-guide" },
    { label: "Contact Us", href: "/contact" },
    { label: "FAQs", href: "/faqs" },
  ],
  Company: [
    { label: "About Semilia", href: "/about" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Cookies", href: "/cookies" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand column */}
          <div className="space-y-5">
            <Image
              src="/semilia-logo-nobg.png"
              alt="Semilia"
              width={100}
              height={36}
              className="object-contain brightness-0 invert opacity-90"
            />
            <p className="text-sm font-sans text-white/60 leading-relaxed max-w-xs">
              Luxury African fashion. Dressed in heritage, crafted for today.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://www.instagram.com/semilia.tgf?igsh=bTM5bXVpMnl5bWQ2" target="_blank" rel="noopener noreferrer"
                className="text-white/50 hover:text-primary transition-colors" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://wa.me/message/Y476VXL22R7WG1" target="_blank" rel="noopener noreferrer"
                className="text-white/50 hover:text-primary transition-colors" aria-label="WhatsApp">
                <Phone size={18} />
              </a>
              <a href="https://www.facebook.com/share/1HHeogWe8h/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer"
                className="text-white/50 hover:text-primary transition-colors" aria-label="Facebook">
                <Facebook size={18} />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(LINKS).map(([group, items]) => (
            <div key={group}>
              <h4 className="text-[10px] font-semibold font-sans uppercase tracking-widest text-primary mb-5">
                {group}
              </h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm font-sans text-white/60 hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 flex justify-center">
          <p className="text-xs font-sans text-white/40">
            © {new Date().getFullYear()} Semilia. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
