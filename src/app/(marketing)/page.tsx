import HeroSection from "../components/landingpage/herosection";
import HomepageSection from "../components/landingpage/homepage_section";
import TissPopup from "../components/landingpage/TissPopup";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "PrelimsPass | UPSC Prelims & Mains Practice",
  description:
    "Practice UPSC Prelims mock tests and PYQs, and Mains answer writing with evaluation and 1-to-1 feedback. Track your performance and prepare with PrelimsPass.",
  path: "/",
  absoluteTitle: true,
});

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <HomepageSection />
    </main>
  );
}