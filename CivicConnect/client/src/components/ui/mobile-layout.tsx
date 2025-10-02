import { ReactNode } from "react";
import { Header } from "@/components/navigation/header";
import { MobileFooter } from "@/components/navigation/mobile-footer";
import type { User } from "@shared/schema";
import type { LucideIcon } from "lucide-react";

interface FooterItem {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
  testId?: string;
}

interface HeaderProps {
  title: string;
  showProfile?: boolean;
  showNotifications?: boolean;
  user: User;
}

interface MobileLayoutProps {
  children: ReactNode;
  header: HeaderProps;
  footer: {
    items: FooterItem[];
  };
}

export function MobileLayout({ children, header, footer }: MobileLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header 
        title={header.title}
        user={header.user}
        showProfile={header.showProfile}
        showNotifications={header.showNotifications}
      />
      
      <main className="flex-1 pt-16 pb-20">
        {children}
      </main>
      
      <MobileFooter items={footer.items} />
    </div>
  );
}
