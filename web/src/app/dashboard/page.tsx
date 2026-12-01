import { Outfit } from "next/font/google";
import { VisualDashboard } from "@/components/visual/visual-dashboard";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata = { title: "CADS | Dashboard" };

export default function DashboardPage() {
  return (
    <div className={`${outfit.variable} min-h-screen bg-background font-[family-name:var(--font-outfit)] text-foreground`}>
      <VisualDashboard />
    </div>
  );
}
