import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Pricing",
  description:
    "See PrelimsPass plans for UPSC Prelims practice and Mains answer writing, and choose the one that suits your preparation.",
  path: "/pricing",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}