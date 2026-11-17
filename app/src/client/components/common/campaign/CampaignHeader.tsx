import { ReactNode } from "react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

const CampaignHeader: React.FC<HeaderProps> = ({
  title,
  subtitle,
  actions,
}) => {
  return (
    <header className="sticky top-0 z-20 flex w-full items-center justify-between border-b border-zinc-800 bg-black p-4">
      <div>
        <h1 className="text-xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
      </div>
      <div className="flex gap-2">{actions}</div>
    </header>
  );
};

export default CampaignHeader;
