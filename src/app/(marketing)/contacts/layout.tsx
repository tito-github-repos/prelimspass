import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact Us",
  description:
    "Contact PrelimsPass in Chennai by phone or email with questions about exams, payments or mentorship.",
  path: "/contacts",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}