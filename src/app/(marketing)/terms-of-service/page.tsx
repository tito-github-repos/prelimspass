import Link from "next/link";
import LegalPage, { COMPANY, GrievanceDetails } from "../../components/landingpage/LegalPage";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Terms and Conditions",
  description:
    "Terms of use, payment, refund and cancellation rules for PrelimsPass, For-Facts, Write-Right and mentorship.",
  path: "/terms-of-service",
});

export default function TermsOfServicePage() {
  return (
    <LegalPage
      title="Terms and Conditions"
    >
      <h2>1. Acceptance</h2>
      <p>
        These Terms apply to https://www.prelimspass.com, the For-Facts web app,
        the For-Facts and Write-Right mobile apps, and our mentorship and related
        services (the “Services”), operated by {COMPANY.legalName}{" "}
        (“PrelimsPass”, “we”). By registering or using the Services you accept
        these Terms, including the <a href="#refunds">Refund and Cancellation</a>{" "}
        rules in section 5, and our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

      <h2>2. Not affiliated with UPSC</h2>
      <p>
        PrelimsPass is a private training platform. We are <strong>not affiliated
        with or endorsed by the UPSC</strong> or any government body. Our content
        is practice material, and real exams may differ.
      </p>

      <h2>3. Accounts</h2>
      <ul>
        <li>You must be 18 or older. A minor may use the Services only with a parent or guardian’s consent and supervision.</li>
        <li>Give true details. One person, one account. Do not share your login.</li>
        <li>You are responsible for activity under your account. Tell us at once if it is misused.</li>
        <li>We may suspend or close accounts that break these Terms.</li>
      </ul>

      <h2>4. Paid content and payment</h2>
      <ul>
        <li>Registration is free. You pay only to unlock exams, packs or mentorship, at the price shown at checkout.</li>
        <li>Payments are taken through Razorpay. We do not see or store your card, UPI or bank details.</li>
        <li>The exam or service is activated after we confirm your payment. If you are charged but it is not activated, contact us (see <a href="#refunds">section 5</a>).</li>
        <li>Access lasts for the period or attempts stated on the product page at purchase.</li>
        <li>All products are digital. We do not ship anything unless a product page says so.</li>
      </ul>

      <h2 id="refunds">5. Refund and cancellation</h2>
      <p>
        Our products are digital and become available to you as soon as they are
        activated, so they cannot be returned. Please try the free features and
        read the product details before you pay.{" "}
        <strong>There is no refund once an exam or service is activated or accessed.</strong>
      </p>

      <h3>5.1 When we may refund</h3>
      <p>We may approve a refund only if:</p>
      <ul>
        <li>You were charged twice for the same product.</li>
        <li>Money was deducted but the exam or service was not activated, and we could not activate it.</li>
        <li>We stop a paid service permanently before you have used it.</li>
        <li>We cancel a mentorship session and cannot reschedule it.</li>
        <li>You were charged an incorrect amount because of our error.</li>
      </ul>
      <p>
        Every case is checked against our records. The decision of management is
        final, subject to your consumer rights.
      </p>

      <h3>5.2 No refund for</h3>
      <ul>
        <li>Change of mind, or buying the wrong exam or pack, after activation.</li>
        <li>Exams you have already accessed or attempted, evaluations used, or sessions attended.</li>
        <li>Results in a real exam, as we do not guarantee results.</li>
        <li>Accounts closed for breaking these Terms.</li>
        <li>Free rewards, such as Silver Streak benefits.</li>
        <li>Problems caused by your own device or internet connection.</li>
      </ul>

      <h3>5.3 How to request a refund</h3>
      <p>
        Contact us within <strong>7 working days</strong> of payment, either by
        email at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> from your
        registered address with the subject “Refund request”, or by phone on{" "}
        {COMPANY.phone} ({COMPANY.hours}). Please share your name, registered
        email, product, payment date, amount, payment ID or screenshot, and the
        reason for your request. Requests received after this period may not be
        considered.
      </p>

      <h3>5.4 What happens next</h3>
      <ul>
        <li>We acknowledge your request within 48 hours.</li>
        <li>Our team verifies your payment, account and usage details. We may contact you for more information.</li>
        <li>We will inform you whether the request is approved.</li>
        <li>Approved refunds are processed manually by PrelimsPass management, not through Razorpay, to your bank account or UPI ID after we verify it. This will normally be the account you paid from.</li>
        <li>Processing may take some time. We will keep you informed and confirm once the refund has been made.</li>
        <li>Purchases made through the Google Play Store follow Google Play’s refund process.</li>
      </ul>

      <h3>5.5 Cancellation</h3>
      <p>
        Digital exams and packs cannot be cancelled after activation. A
        mentorship session may be cancelled at least 24 hours before it begins,
        and we will reschedule it or refund it under section 5.1.
      </p>

      <h2>6. Silver Streak rewards</h2>
      <p>
        Quizzes on any 7 different days in the For-Facts Mobile App may earn free
        CSAT classes and Prelims or Mains one-to-one consulting. These rewards
        have no cash value, cannot be transferred, and may be changed or
        withdrawn. Misuse, such as fake or automated attempts, voids them.
      </p>

      <h2>7. Acceptable use</h2>
      <p>You must not:</p>
      <ul>
        <li>Copy, scrape, record, share, resell or republish our questions, answers, explanations, evaluations or videos.</li>
        <li>Use bots or scripts, or bypass our security, copy-protection or payment features.</li>
        <li>Share or sell your access, or use another person’s payment method without permission.</li>
        <li>Cheat or manipulate attempts, scores or rewards.</li>
        <li>Upload unlawful, abusive, obscene or infringing content (see Rule 3(1)(b), IT Intermediary Rules, 2021).</li>
      </ul>
      <p>
        We may remove content and suspend or close accounts, without refund, and
        report unlawful acts.
      </p>

      <h2>8. Intellectual property</h2>
      <p>
        All content, names (PrelimsPass, For-Facts, Write-Right, Silver Streak),
        designs and software belong to us or our licensors and are protected by
        law. We give you a personal, non-transferable licence to use them for your
        own preparation. You own the answers you submit and allow us to store,
        process and evaluate them to run the Services.
      </p>

      <h2>9. No guarantee</h2>
      <p>
        Scores, ranks and evaluations are for practice. We do not guarantee
        selection, marks or any result. Content may contain errors, and we correct
        confirmed errors where reasonably possible. The Services may be
        interrupted, and we may change or stop features.
      </p>

      <h2>10. Mentorship</h2>
      <p>
        Mentorship gives general academic guidance. It is not legal, financial,
        medical or psychological advice. You are responsible for your own
        decisions.
      </p>

      <h2>11. Data protection</h2>
      <p>
        We handle your data under the DPDP Act, 2023 as set out in our{" "}
        <Link href="/privacy-policy">Privacy Policy</Link>. You may exercise your
        rights as described there.
      </p>

      <h2>12. Liability</h2>
      <p>
        The Services are provided “as is”. To the extent the law allows, we are
        not liable for indirect or consequential loss, or loss of marks, rank,
        opportunity or data. Our total liability for any claim is limited to the
        amount you paid for the product concerned in the previous 12 months. Your
        rights under the Consumer Protection Act, 2019 are not affected. You agree
        to cover losses we suffer from your breach of these Terms or your unlawful
        use.
      </p>

      <h2>13. Ending access</h2>
      <p>
        You may close your account by writing to us. We may suspend or end access
        if you break these Terms or the law requires. Closing or ending an account
        does not by itself earn a refund.
      </p>

      <h2>14. Grievance Officer</h2>
      <GrievanceDetails />

      <h2>15. Law and courts</h2>
      <p>
        Indian law governs these Terms. Courts at Chennai, Tamil Nadu have
        jurisdiction, without affecting your right to approach a consumer forum
        under the Consumer Protection Act, 2019.
      </p>

      <h2>16. General</h2>
      <p>
        We may update these Terms and will post the new version on this page.
        Continued use means you accept the update. If any part is invalid, the rest stays in
        force. We are not liable for delays caused by events beyond our control.
      </p>
    </LegalPage>
  );
}