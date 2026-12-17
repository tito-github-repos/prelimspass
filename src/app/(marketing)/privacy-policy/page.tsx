import { pageMetadata } from "@/lib/seo";
import LegalPage, { COMPANY, GrievanceDetails } from "../../components/landingpage/LegalPage";


export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "How PrelimsPass collects, uses, shares and protects your personal data under the DPDP Act, 2023.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
    >
      <h2>1. About this policy</h2>
      <p>
        {COMPANY.legalName} operates PrelimsPass (“we”, “us”) at
        https://www.prelimspass.com, the For-Facts web app, and the For-Facts and
        Write-Right mobile apps (the “Services”). This policy explains how we
        handle your personal data under the Digital Personal Data Protection Act,
        2023 (DPDP Act), the IT Act, 2000 and the SPDI Rules, 2011. By
        registering and ticking the consent box, you agree to it.
      </p>

      <h2>2. Data we collect</h2>
      <ul>
        <li><strong>You give us:</strong> name, email, mobile number, password (stored hashed), profile details, exam answers and answer-writing submissions, mentorship details, and messages you send us.</li>
        <li><strong>Payment:</strong> plan or exam bought, amount, date, and payment ID. Card, UPI and bank details for payment go to Razorpay and are not stored by us. If a refund is approved, we use the bank account or UPI ID you provide to pay it.</li>
        <li><strong>Automatic:</strong> IP address, browser and device details, pages used, error logs, and a login token kept in your browser.</li>
        <li><strong>Bot protection:</strong> Cloudflare Turnstile and a hidden form field check that you are a person, using browser and network signals.</li>
      </ul>
      <p>
        We do not ask for government ID, card numbers, or health, caste, religion
        or political details. Please do not send them.
      </p>

      <h2>3. Why we use it</h2>
      <ul>
        <li>To create your account, run exams, give scores, evaluations and feedback, and run mentorship.</li>
        <li>To confirm payments, activate what you bought and pay approved refunds.</li>
        <li>To send service messages (verification, receipts, notices) and reply to you.</li>
        <li>To keep the Services secure and prevent bots, fraud and misuse.</li>
        <li>To improve the Services, and to meet legal and tax duties.</li>
        <li>To send offers only if you separately agree. You can withdraw at any time.</li>
      </ul>
      <p>
        We use your data only for these purposes, and only the data needed for
        them. We do not sell it.
      </p>

      <h2>4. Who we share it with</h2>
      <table>
        <thead>
          <tr><th>Recipient</th><th>Purpose</th></tr>
        </thead>
        <tbody>
          <tr><td>Razorpay</td><td>Taking payments</td></tr>
          <tr><td>Vercel</td><td>Hosting the website and app</td></tr>
          <tr><td>Cloudflare</td><td>Bot protection on login and registration</td></tr>
          <tr><td>Email service provider</td><td>Sending verification and service emails</td></tr>
          <tr><td>Google</td><td>Maps on our Contact page, Play Store, and sign-in or app services if used</td></tr>
          <tr><td>Our mentors and evaluators</td><td>Delivering mentorship and answer evaluation</td></tr>
          <tr><td>Authorities</td><td>Only when the law requires</td></tr>
        </tbody>
      </table>
      <p>
        Some providers may store data on servers outside India. We transfer data
        only where Indian law allows.
      </p>

      <h2>5. Security</h2>
      <p>
        We use HTTPS, hashed passwords, bot protection, session timeout and
        restricted access. No system is fully secure, so keep your password
        private. If a data breach affects you, we will inform you and the
        authorities as the law requires.
      </p>

      <h2>6. Children</h2>
      <p>
        The Services are for users aged 18 and above. A person under 18 may use
        them only with a parent or guardian’s verifiable consent. We do not track,
        profile or show targeted advertising to children. If a child has
        registered without consent, write to us and we will delete the account.
      </p>

      <h2>7. Your rights</h2>
      <p>Under the DPDP Act you may:</p>
      <ul>
        <li>Ask for a summary of your data and how it is used.</li>
        <li>Correct or complete your data, or ask us to erase it.</li>
        <li>Withdraw consent at any time (this does not affect past use, and some features may stop).</li>
        <li>Nominate another person to act for you if you die or cannot act.</li>
        <li>Raise a grievance with us.</li>
      </ul>
      <p>
        Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> from your
        registered address with the subject “Privacy request”. We reply within 30
        days. If you are not satisfied, you may complain to the Data Protection
        Board of India.
      </p>

      <h2>8. Cookies and local storage</h2>
      <p>
        We use a login token and session data in your browser to keep you signed
        in. Cloudflare may use small items for bot checks. You can clear or block
        them in your browser, but you may be signed out and parts of the Services
        may not work.
      </p>

      <h2>9. Grievance Officer</h2>
      <GrievanceDetails />

      <h2>10. Changes</h2>
      <p>
        We may update this policy and will post the new version on this page.
        For material changes we will notify you, and ask for consent again where the law
        requires.
      </p>
    </LegalPage>
  );
}