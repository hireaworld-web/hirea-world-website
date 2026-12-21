import "./admin.css";
import AdminApp from "@/components/admin/AdminApp";

export const metadata = {
  title: "Business Dashboard — hiréa WORLD",
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "hiréa", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/app-icons/apple-180.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#241407",
};

export default function AdminPage() {
  return <AdminApp />;
}
