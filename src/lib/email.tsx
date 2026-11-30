import { render } from "@react-email/render";
import OtpEmail from "@/templates/OtpEmail";
import { resend } from "./resend";
import WelcomeEmail from "@/templates/WelcomeEmail";

export const sendOtpEmail = async (to: string, otp: string) => {
  try {
    const html = await render(<OtpEmail otp={otp} />);

    const response = await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to,
      subject: "PrelimsPass - Password Reset Code",
      html,
    });

    console.log("OTP Email:", response);
  } catch (error) {
    console.error("EMAIL ERROR:", error);
  }
};

export const sendWelcomeEmail = async (to: string, firstName: string) => {
  try {
    const html = await render(<WelcomeEmail firstName={firstName} />);

    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to,
      subject: "Welcome to PrelimsPass - Registration Successful",
      html,
    });

    if (error) {
      console.error("WELCOME EMAIL ERROR:", error);
      return;
    }
    console.log("Welcome email sent:", data?.id);
  } catch (error) {
    console.error("WELCOME EMAIL ERROR:", error);
  }
};

import AdminNewRegistrationEmail from "@/templates/AdminNewRegistrationEmail";
import PaymentConfirmationEmail from "@/templates/PaymentConfirmationEmail";

export const sendAdminNewRegistrationEmail = async (user: {
  name: string;
  email: string;
  username: string;
  mobile: string;
}) => {
  try {
    const adminEmails = process.env.ADMIN_EMAIL?.split(",")
      .map((e) => e.trim())
      .filter(Boolean);

    if (!adminEmails || adminEmails.length === 0) {
      console.warn("ADMIN_EMAIL is not set, skipping admin notification");
      return;
    }

    const registeredAt = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const html = await render(
      <AdminNewRegistrationEmail {...user} registeredAt={registeredAt} />,
    );

    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to: adminEmails,
      subject: `New Registration - ${user.name}`,
      html,
    });

    if (error) {
      console.error("ADMIN EMAIL ERROR:", error);
      return;
    }
    console.log("Admin notification sent:", data?.id);
  } catch (error) {
    console.error("ADMIN EMAIL ERROR:", error);
  }
};
export const sendPaymentConfirmationEmail = async (
  to: string,
  details: {
    name: string;
    item: string; // practice exam name, or "Mock Exams"
    amount: string; // e.g. "999"
    paymentId: string;
    paidOn: string;
    validTill: string; // plan expiry date, e.g. "30 Nov 2027"
  },
) => {
  try {
    const html = await render(
      <PaymentConfirmationEmail
        name={details.name}
        course={details.item}
        amount={details.amount}
        paymentId={details.paymentId}
        paidOn={details.paidOn}
        validTill={details.validTill}
      />,
    );

    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to,
      subject: "Payment Successful - PrelimsPass",
      html,
    });

    if (error) {
      console.error("PAYMENT EMAIL ERROR:", error);
      return;
    }
    console.log("Payment email sent:", data?.id);
  } catch (error) {
    console.error("PAYMENT EMAIL ERROR:", error);
  }
};