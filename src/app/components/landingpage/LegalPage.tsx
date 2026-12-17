export const COMPANY = {
  legalName: "TITO Engineering Products & Services (a proprietorship of Kaniselvam Paraman)",
  grievanceOfficer: "Kaniselvam Paraman",
  email: "prelimspass@gmail.com",
  phone: "+91 93442 71134",
  hours: "Monday to Friday, 9:00 AM to 6:00 PM IST",
  address:
    "B4, Lumiers Enclave, #5/1092, Giri Nagar Main Road, Ramapuram, Chennai – 600089, Tamil Nadu, India",
};

export function GrievanceDetails() {
  return (
    <>
      <ul>
        <li>Name: {COMPANY.grievanceOfficer}</li>
        <li>
          Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
        </li>
        <li>
          Phone: {COMPANY.phone} ({COMPANY.hours})
        </li>
        <li>Address: {COMPANY.address}</li>
      </ul>
      <p>
        We acknowledge complaints within 48 hours and resolve them within one
        month.
      </p>
    </>
  );
}

const css = `
.legal { max-width: 900px; margin: 0 auto; padding: 24px 24px 64px; color: #263238; font-size: 15px; line-height: 1.75; overflow-wrap: anywhere; }
.legal-header { background: #ecfdf3; border-left: 6px solid #16a34a; border-radius: 12px; padding: 20px 24px; margin-bottom: 24px; }
.legal h1 { color: #14532d; font-size: 32px; font-weight: 800; line-height: 1.25; margin: 0; }
.legal h2 { color: #15803d; border-bottom: 2px solid #dcfce7; padding-bottom: 6px; font-size: 20px; font-weight: 700; margin: 32px 0 12px; scroll-margin-top: 100px; }
.legal h3 { color: #166534; font-size: 16px; font-weight: 700; margin: 20px 0 8px; }
.legal p { margin: 10px 0; }
.legal ul { list-style: disc; padding-left: 24px; margin: 10px 0; }
.legal li { margin-bottom: 5px; }
.legal a { color: #128a3e; font-weight: 600; }
.legal table { width: 100%; border-collapse: collapse; margin: 16px 0; }
.legal th { background: #ecfdf3; color: #14532d; }
.legal th, .legal td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
`;

export default function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="legal">
      <style>{css}</style>
      <div className="legal-header">
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  );
}