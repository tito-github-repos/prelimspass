import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Create Your Free Account",
  description:
    "Register free on PrelimsPass to start practising UPSC Prelims previous year questions.",
  path: "/register",
});

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}