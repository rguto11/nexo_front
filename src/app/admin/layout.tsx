import { AppArea } from "@/components/shell/AppArea";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AppArea area="admin">{children}</AppArea>;
}
