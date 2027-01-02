import { SiteHeader } from "@/components/layout/site-header";

export default function TerminalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-screen overflow-x-clip text-[15px] leading-normal tabular-nums">
      <SiteHeader />
      {children}
    </div>
  );
}
