import AnalyticsPage from "@/client/components/analytics/AnalyticsPage";

export const dynamic = "force-dynamic";

export default async function Analytics() {
  return (
    <main className="min-h-screen p-8 pb-24">
      <section className="mx-auto space-y-8">
        <AnalyticsPage selectedTab="email-stats" setSelectedTab={() => {}} />
      </section>
    </main>
  );
}
