// app/(dashboard)/layout.jsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Sidebar from "@/components/layout/Sidebar";
import DashboardNavbar from "@/components/layout/DashboardNavbar";

export default async function DashboardLayout({ children }) {
  let session;

  try {
    session = await getServerSession(authOptions);
  } catch (err) {
    console.error("❌ Auth error in layout:", err);
  }

  if (!session) {
    redirect("/login");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div
        style={{
          marginLeft: 230,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: "var(--bg-primary)",
          minHeight: "100vh",
        }}
      >
        <DashboardNavbar />
        <main style={{ flex: 1, padding: "28px", overflowY: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
}