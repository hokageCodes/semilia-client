
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import QueryProvider from "../components/QueryProvider";
import { CurrencyProvider } from "../lib/CurrencyContext";

export const metadata = {
  title: "Semilia Admin",
  description: "Semilia Luxury Fashion Admin",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <CurrencyProvider>
            {children}
          </CurrencyProvider>
        </QueryProvider>
        <ToastContainer position="top-right" autoClose={3000} />
      </body>
    </html>
  );
}
