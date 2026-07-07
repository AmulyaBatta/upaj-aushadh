import React from "react";
import "./globals.css";

import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { RoleProvider } from "@/context/RoleContext";
import { NotificationProvider } from "@/context/NotificationContext";

export const metadata = {
  title: "UPAJ-AUSHADH",
  description: "AI-powered Healthcare Resource Management & Monitoring System",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50">
        <LanguageProvider>
          <AuthProvider>
            <RoleProvider>
              <NotificationProvider>
                {children}
              </NotificationProvider>
            </RoleProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
