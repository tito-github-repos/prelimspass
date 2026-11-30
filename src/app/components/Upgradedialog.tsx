"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  IconButton,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { MOCK_PACKAGE_PRICE, THEME_DEFAULT_PRICE } from "@/config/pricing";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const GREEN = "#16a34a";
const DARK_GREEN = "#0f7a35";
const BUTTON_GRADIENT = "linear-gradient(90deg, #1fa84c 0%, #0f7a35 100%)";
const BUTTON_GRADIENT_HOVER = "linear-gradient(90deg, #189544 0%, #0c6a2d 100%)";

const loadRazorpayScript = () =>
  new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

/* ---------------------------------- */
/* Illustrations (inline SVG)          */
/* ---------------------------------- */
const ChecklistIllustration = () => (
  <svg width="130" height="112" viewBox="0 0 130 112" fill="none">
    {/* sparkles */}
    <path d="M14 38l8 4M20 22l6 6M108 24l-6 6" stroke="#7bd49a" strokeWidth="3" strokeLinecap="round" />
    {/* document */}
    <rect x="26" y="12" width="68" height="88" rx="9" fill="#ffffff" stroke="#cfe8d7" strokeWidth="2.5" />
    <rect x="46" y="6" width="28" height="14" rx="5" fill="#e9f7ee" stroke="#cfe8d7" strokeWidth="2.5" />
    {/* rows */}
    {[34, 54, 74].map((y) => (
      <g key={y}>
        <rect x="35" y={y} width="14" height="14" rx="3.5" fill="#e9f7ee" stroke={GREEN} strokeWidth="2" />
        <path d={`M38.5 ${y + 7.5}l3 3 5-6`} stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="56" y={y + 2} width="28" height="3.5" rx="1.75" fill="#cdd5dd" />
        <rect x="56" y={y + 8.5} width="20" height="3.5" rx="1.75" fill="#e2e8ee" />
      </g>
    ))}
    {/* lock badge */}
    <circle cx="94" cy="80" r="21" fill="#1fa84c" stroke="#ffffff" strokeWidth="4" />
    <rect x="84" y="78" width="20" height="14" rx="3.5" fill="#ffffff" />
    <path d="M88.5 78v-4a5.5 5.5 0 0111 0v4" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    <circle cx="94" cy="85" r="2" fill="#1fa84c" />
  </svg>
);

const TrophyIllustration = () => (
  <svg width="120" height="100" viewBox="0 0 120 100" fill="none">
    <defs>
      <linearGradient id="goldCup" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd75e" />
        <stop offset="1" stopColor="#e9a416" />
      </linearGradient>
    </defs>
    {/* sparkles */}
    <path d="M14 30l6 3M100 18l5-4M108 44l6 1M8 52l5 0" stroke="#f5c842" strokeWidth="2.5" strokeLinecap="round" />
    {/* handles */}
    <path d="M33 20H17c0 20 8 30 24 32" stroke="#e9a416" strokeWidth="6" strokeLinecap="round" />
    <path d="M87 20h16c0 20-8 30-24 32" stroke="#e9a416" strokeWidth="6" strokeLinecap="round" />
    {/* cup */}
    <path d="M31 10h58v28c0 18-12 28-29 28S31 56 31 38z" fill="url(#goldCup)" />
    {/* stem + base */}
    <rect x="54" y="64" width="12" height="14" fill="#e9a416" />
    <rect x="38" y="78" width="44" height="10" rx="3" fill="url(#goldCup)" />
    {/* star */}
    <path d="M60 20l4.6 9.4 10.3 1.5-7.5 7.3 1.8 10.3L60 43.5l-9.2 4.9 1.8-10.3-7.5-7.3 10.3-1.5z" fill="#fff6cc" />
  </svg>
);

const BestValueRibbon = () => (
  <Box
    sx={{
      mt: "-14px",
      px: 3.5,
      py: 0.6,
      color: "#fff",
      fontWeight: 800,
      fontSize: 11.5,
      letterSpacing: 0.6,
      background: "linear-gradient(180deg, #f6b93b 0%, #e09a14 100%)",
      clipPath: "polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%, 5% 50%)",
      filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.15))",
    }}
  >
    BEST VALUE
  </Box>
);

const PricePill = ({ amount }: { amount: number }) => (
  <Box
    sx={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 0.75,
      px: 3,
      py: 0.75,
      borderRadius: 999,
      bgcolor: "#e9f7ee",
    }}
  >
    <Typography sx={{ fontSize: 30, fontWeight: 800, color: DARK_GREEN, lineHeight: 1.2 }}>
      ₹{amount}
    </Typography>
    <Typography sx={{ fontSize: 13, color: "#64748b" }}>/ Year</Typography>
  </Box>
);

const MOCK_BENEFITS = [
  "Access all mock exams",
  "Practice without restrictions",
  "Prepare with a complete collection",
];

/* ---------------------------------- */
/* Dialog                              */
/* ---------------------------------- */
interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  /** id of the exam the student clicked (needed for theme exams) */
  examId?: number | null;
  /** Name of the exam the student clicked */
  examTitle?: string;
  /** true = theme-100 practice exam, false = mock package */
  isTheme100?: boolean;
  /** price sent by the API for this exam (theme exams only) */
  price?: number | null;
  /** called after a successful payment (default: reload the page) */
  onPaid?: () => void;
}

export default function UpgradeDialog({
  open,
  onClose,
  examId = null,
  examTitle,
  isTheme100 = false,
  price = null,
  onPaid,
}: UpgradeDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const amount = isTheme100
    ? (price ?? THEME_DEFAULT_PRICE)
    : MOCK_PACKAGE_PRICE;

  const getToken = () =>
    localStorage.getItem("token") || sessionStorage.getItem("token");

  const handleClose = () => {
    if (loading) return;
    setError("");
    onClose();
  };

  const finishPaid = () => {
    setLoading(false);
    onClose();
    if (onPaid) onPaid();
    else window.location.reload();
  };

  const handlePay = async () => {
    setLoading(true);
    setError("");

    // a theme exam can't be bought without an exam id
    if (isTheme100 && !examId) {
      setError("Could not identify this exam. Please refresh and try again.");
      setLoading(false);
      return;
    }

    const scriptOk = await loadRazorpayScript();
    if (!scriptOk) {
      setError("Could not load the payment window. Check your connection.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          type: isTheme100 ? "theme_practice" : "mock_package",
          examId: isTheme100 ? examId : undefined,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Could not start payment");
        setLoading(false);
        return;
      }

      // server found a payment already captured at Razorpay and activated it
      if (data.alreadyPaid) {
        finishPaid();
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: "PrelimsPass",
        description: isTheme100 ? examTitle : "Full Mock Package",
        prefill: data.prefill,
        theme: { color: "#16a34a" },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.success) {
              finishPaid();
            } else {
              setError(
                verifyData.message ||
                  "Payment received but not confirmed yet. Please refresh in a minute.",
              );
              setLoading(false);
            }
          } catch {
            setError(
              "Payment received but not confirmed yet. Please refresh in a minute.",
            );
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });

      rzp.on("payment.failed", (response: any) => {
        setError(
          response?.error?.description || "Payment failed. Please try again.",
        );
        setLoading(false);
      });

      rzp.open();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      // lets the Razorpay popup receive typing while this dialog is open
      disableEnforceFocus
      PaperProps={{
        sx: {
          borderRadius: "6px",
          overflow: "hidden",
          position: "relative",
          m: 2,
          width: "100%",
          maxWidth: 360,
        },
      }}
    >
      {/* soft green decoration */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: isTheme100 ? 150 : 170,
          pointerEvents: "none",
          background: isTheme100
            ? "radial-gradient(circle at 0% 0%, #d6f0de 0%, rgba(214,240,222,0) 60%)"
            : "linear-gradient(180deg, #def3e5 0%, rgba(222,243,229,0) 100%)",
        }}
      />

      {/* close button */}
      <IconButton
        onClick={handleClose}
        disabled={loading}
        aria-label="Close"
        size="small"
        sx={{ position: "absolute", top: 10, right: 10, color: "#475569", zIndex: 1 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>

      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          px: { xs: 2.5, sm: 3 },
          pt: 3.5,
          pb: 3,
        }}
      >
        {isTheme100 ? <ChecklistIllustration /> : <TrophyIllustration />}
        {!isTheme100 && <BestValueRibbon />}

        <Typography
          sx={{
            mt: 1.5,
            fontWeight: 800,
            fontSize: { xs: 19, sm: 21 },
            color: "#1e293b",
          }}
        >
          {isTheme100 ? "Unlock This Exam" : "Unlock All Mock Exams"}
        </Typography>

        {isTheme100 && examTitle && (
          <Typography
            title={examTitle}
            sx={{
              mt: 0.5,
              fontWeight: 700,
              fontSize: { xs: 14, sm: 15 },
              color: DARK_GREEN,
              wordBreak: "break-word",
              lineHeight: 1.35,
              maxWidth: 280,
            }}
          >
            {examTitle}
          </Typography>
        )}

        <Typography
          sx={{
            mt: 0.75,
            fontSize: { xs: 13, sm: 13.5 },
            color: "#64748b",
            lineHeight: 1.55,
            maxWidth: 260,
          }}
        >
          {isTheme100
            ? "Get access to this exam and start practising today."
            : "Get unlimited access to all mock exams for one year."}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <PricePill amount={amount} />
        </Box>

        {/* mock package benefits */}
        {!isTheme100 && (
          <Box
            sx={{
              mt: 2,
              width: "100%",
              bgcolor: "#eaf7ee",
              borderRadius: "6px",
              px: 2,
              py: 1.5,
              display: "flex",
              flexDirection: "column",
              gap: 1,
              textAlign: "left",
            }}
          >
            {MOCK_BENEFITS.map((text) => (
              <Box key={text} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CheckCircleIcon sx={{ fontSize: 18, color: GREEN }} />
                <Typography sx={{ fontSize: 13, color: "#334155" }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        )}

        {isTheme100 && (
          <Box sx={{ width: "100%", borderTop: "1px solid #eef0f2", mt: 2.25 }} />
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 2, width: "100%", textAlign: "left" }}>
            {error}
          </Alert>
        )}

        <Button
          fullWidth
          variant="contained"
          onClick={handlePay}
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={18} color="inherit" /> : null
          }
          sx={{
            mt: isTheme100 ? 2.25 : 2,
            textTransform: "none",
            fontWeight: 700,
            fontSize: 15,
            borderRadius: "6px",
            py: 1.2,
            color: "#fff",
            background: BUTTON_GRADIENT,
            boxShadow: "0 2px 8px rgba(15,122,53,0.35)",
            "&:hover": {
              background: BUTTON_GRADIENT_HOVER,
              boxShadow: "0 4px 12px rgba(15,122,53,0.45)",
            },
          }}
        >
          {loading
            ? "Please wait..."
            : isTheme100
              ? "Unlock Exam"
              : "Get Full Access"}
        </Button>
      </Box>
    </Dialog>
  );
}