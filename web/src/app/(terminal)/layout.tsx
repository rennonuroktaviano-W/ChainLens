import { SiteHeader } from "@/components/layout/site-header";
import { BoardProvider } from "@/components/terminal/board-provider";

export default function TerminalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen overflow-x-clip text-[15px] leading-normal tabular-nums">
      <SiteHeader />
      <BoardProvider>{children}</BoardProvider>
    </div>
  );
}
