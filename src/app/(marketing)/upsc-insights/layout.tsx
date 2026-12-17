import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "UPSC Insights",
  description:
    "UPSC preparation insights from PrelimsPass to help you plan your Prelims and Mains study.",
  path: "/upsc-insights",
});

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return children;
}