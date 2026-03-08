
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import QueryProvider from "../components/QueryProvider";

export const metadata = {
  title: "Semilia Admin",
  description: "Semilia Luxury Fashion Admin",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
        <ToastContainer position="top-right" autoClose={3000} />
      </body>
    </html>
  );
}
