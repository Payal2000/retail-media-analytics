import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: '--font-jakarta',
  weight: ['300', '400', '500', '600', '700'],
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: '--font-ibm-mono',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: "Retail Media Analytics | Real-Time Dashboard",
  description: "Advanced retail media advertising analytics platform with real-time metrics and insights",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${jakarta.variable} ${ibmMono.variable} font-sans antialiased`}>
        <SidebarProvider>
          <AppSidebar />
          {children}
        </SidebarProvider>
      </body>
    </html>
  );
}
