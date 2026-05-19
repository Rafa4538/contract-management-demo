import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Contract Management System Demo",
  description: "Sistema demostrativo de gestión de contratos laborales — datos ficticios",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
