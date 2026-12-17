import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "UPSC Mentorship",
  description:
    "Academic guidance for your UPSC preparation through PrelimsPass mentorship.",
  path: "/mentorship",
});

export default function MentorshipLayout({ children }: { children: React.ReactNode }) {
  return children;
}