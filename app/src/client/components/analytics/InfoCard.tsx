"use client";
import { LucideIcon } from "lucide-react";

interface InfoCardProps {
  infoCardsData: {
    label: string;
    value: string;
    color: string;
    icon: LucideIcon;
    count?: number;
    rate?: number;
  }[];
  filter: string;
}

// const tooltips: { [key: string]: string } = {
//   "Total Sent": "Number of emails sent",
//   "Open Rate": "Percentage of emails opened",
//   "Click Rate": "Percentage of emails with links clicked",
//   "Reply Rate": "Percentage of emails that received a response",
//   "Unsubscribe Rate": "Percentage of emails that resulted in unsubscriptions",
// };

const InfoCard: React.FC<InfoCardProps> = ({ infoCardsData, filter }) => {
  return (
    <>
      {infoCardsData.map(({ label, value, color, icon: Icon, count, rate }) => {
        // const tooltipLabel = tooltips[label] || "Info about Email Activity";
        return (
          <div
            key={label}
            className="relative mt-6 overflow-hidden rounded-xl border border-zinc-700 bg-[radial-gradient(circle_at_bottom_right,rgba(30,30,30,0.8),rgba(10,10,10,0.9))] p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),_0_10px_15px_-3px_rgba(0,0,0,0.3)]">
            <div className="absolute -bottom-5 -right-5 opacity-5">
              <Icon className="h-24 w-24" />
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs font-medium text-zinc-400">{label}</div>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            {count !== undefined ? (
              <>
                <h5 className="mb-1 text-2xl font-bold text-white">
                  {count.toLocaleString()}
                </h5>
                {rate !== undefined ? (
                  <p className="text-sm text-zinc-300">
                    {Math.round(rate)}% rate
                  </p>
                ) : (
                  <p className="text-sm text-zinc-300">emails sent</p>
                )}
              </>
            ) : (
              <h5 className="mb-1 text-2xl font-bold text-white">{value}</h5>
            )}
            <p className="text-xs text-zinc-400">
              {`(${
                filter === "last7days"
                  ? "Last 7 Days"
                  : filter === "last30days"
                    ? "Last 30 Days"
                    : filter === "last3months"
                      ? "Last 3 Months"
                      : filter === "last6months"
                        ? "Last 6 Months"
                        : "This Year"
              })`}
            </p>
          </div>
        );
      })}
    </>
  );
};

export default InfoCard;
