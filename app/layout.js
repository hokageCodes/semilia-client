import "../lib/api/axiosWithCredentials";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Script from "next/script";
import QueryProvider from "../components/QueryProvider";
import { CurrencyProvider } from "../lib/CurrencyContext";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://semilia-client.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Semilia — Contemporary African Fashion",
    template: "%s | Semilia",
  },
  description:
    "Semilia by Tailorgirl Fashion — contemporary African womenswear and menswear. Adire, co-ords, dresses and more, crafted with intention.",
  keywords: [
    "Semilia", "Tailorgirl Fashion", "African fashion", "Nigerian fashion",
    "Adire", "co-ords", "African dresses", "contemporary African clothing",
    "womenswear Nigeria", "menswear Nigeria", "luxury African fashion",
  ],
  authors: [{ name: "Semilia by Tailorgirl Fashion" }],
  creator: "Tailorgirl Fashion",
  publisher: "Semilia",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: siteUrl,
    siteName: "Semilia",
    title: "Semilia — Contemporary African Fashion",
    description:
      "Contemporary African womenswear and menswear by Tailorgirl Fashion. Adire, co-ords, dresses and more.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Semilia by Tailorgirl Fashion",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Semilia — Contemporary African Fashion",
    description:
      "Contemporary African womenswear and menswear by Tailorgirl Fashion.",
    images: ["/og-image.jpg"],
    creator: "@semilia_tgf",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect to image CDN and other critical origins */}
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
      </head>
      <body>
        <QueryProvider>
          <CurrencyProvider>
            {children}
          </CurrencyProvider>
        </QueryProvider>
        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          toastStyle={{
            fontFamily: "var(--font-sans, Arial, sans-serif)",
            fontSize: "13px",
            borderRadius: "6px",
          }}
        />
        {/* Paystack script removed: loaded dynamically by openPaystackModal */}
      </body>
    </html>
  );
}
