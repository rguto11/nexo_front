import { AppArea } from "@/components/shell/AppArea";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppArea area="app">{children}</AppArea>;
}
