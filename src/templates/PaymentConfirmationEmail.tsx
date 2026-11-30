//src\templates\PaymentConfirmationEmail.tsx
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface PaymentConfirmationEmailProps {
  name: string;
  course: string; // exam title or package name
  amount: string; // e.g. "999"
  paymentId: string;
  paidOn: string;
}

const GREEN = "#0f7a35";

export default function PaymentConfirmationEmail({
  name,
  course,
  amount,
  paymentId,
  paidOn,
}: PaymentConfirmationEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Payment successful - {course}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={header}>
            <Text style={brand}>
              Prelims<span style={{ color: "#bbf7d0" }}>Pass</span>
            </Text>
          </Section>

          <Section style={content}>
            <Heading style={title}>Payment Successful</Heading>
            <Text style={paragraph}>Hi {name || "there"},</Text>
            <Text style={paragraph}>
              Thank you for your purchase. Your payment has been received and{" "}
              <strong>{course}</strong> is now unlocked in your account.
            </Text>

            <Section style={card}>
              <table width="100%" cellPadding={0} cellSpacing={0}>
                <tbody>
                  <tr>
                    <td style={label}>Item</td>
                    <td style={value}>{course}</td>
                  </tr>
                  <tr>
                    <td style={label}>Amount Paid</td>
                    <td style={value}>₹{amount}</td>
                  </tr>
                  <tr>
                    <td style={label}>Payment ID</td>
                    <td style={value}>{paymentId}</td>
                  </tr>
                  <tr>
                    <td style={label}>Paid On</td>
                    <td style={value}>{paidOn}</td>
                  </tr>
                </tbody>
              </table>
            </Section>

            <Text style={paragraph}>
              Log in to your PrelimsPass account to start practising. Please
              keep this email for your records.
            </Text>

            <Hr style={hr} />
            <Text style={small}>
              Need help? Just reply to this email and our team will get back to
              you.
            </Text>
          </Section>

          <Text style={footer}>
            © {new Date().getFullYear()} PrelimsPass. All rights reserved.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

/* ---------- styles ---------- */
const body = {
  backgroundColor: "#f5f7fa",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  margin: 0,
  padding: "24px 0",
};

const container = {
  backgroundColor: "#ffffff",
  borderRadius: "8px",
  border: "1px solid #e6e9ee",
  maxWidth: "560px",
  margin: "0 auto",
  overflow: "hidden" as const,
};

const header = {
  backgroundColor: GREEN,
  padding: "20px 24px",
};

const brand = {
  color: "#ffffff",
  fontSize: "22px",
  fontWeight: 800,
  margin: 0,
};

const content = { padding: "24px" };

const title = {
  color: "#1e293b",
  fontSize: "22px",
  fontWeight: 700,
  margin: "0 0 16px",
};

const paragraph = {
  color: "#475569",
  fontSize: "14.5px",
  lineHeight: "1.6",
  margin: "0 0 14px",
};

const card = {
  backgroundColor: "#e9f7ee",
  borderRadius: "8px",
  padding: "14px 16px",
  margin: "18px 0",
};

const label = {
  color: "#64748b",
  fontSize: "13px",
  padding: "6px 0",
  width: "35%",
  verticalAlign: "top" as const,
};

const value = {
  color: "#1e293b",
  fontSize: "13.5px",
  fontWeight: 600,
  padding: "6px 0",
  wordBreak: "break-all" as const,
};

const hr = { borderColor: "#e6e9ee", margin: "20px 0 14px" };

const small = {
  color: "#7f8c8d",
  fontSize: "12.5px",
  lineHeight: "1.5",
  margin: 0,
};

const footer = {
  color: "#94a3b8",
  fontSize: "12px",
  textAlign: "center" as const,
  padding: "0 24px 20px",
  margin: 0,
};