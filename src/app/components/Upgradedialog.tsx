"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from "@mui/material";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import { MOCK_PACKAGE_PRICE, THEME_DEFAULT_PRICE } from "@/config/pricing";


declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = () =>
  new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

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
  const heading = isTheme100 ? "Unlock this exam" : "Unlock the Full Mock Package";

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

    // FIX: a theme exam can't be bought without an exam id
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

      // FIX: server found a payment already captured at Razorpay and activated it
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
      PaperProps={{ sx: { borderRadius: 3, p: { xs: 1, sm: 1.5 } } }}
    >
      <DialogContent sx={{ textAlign: "center", pb: 1 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            mx: "auto",
            mb: 2,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #fff4d6 0%, #ffe7a8 100%)",
            color: "#d99a1b",
          }}
        >
          <WorkspacePremiumIcon sx={{ fontSize: 34 }} />
        </Box>

        <Typography
          sx={{ fontWeight: 800, fontSize: { xs: 18, sm: 20 }, color: "#1e293b" }}
        >
          {heading}
        </Typography>

        <Typography
          sx={{
            mt: 1,
            fontSize: { xs: 13.5, sm: 14.5 },
            color: "#64748b",
            lineHeight: 1.6,
          }}
        >
          {isTheme100 ? (
            <>
              To access <strong>{examTitle}</strong>, upgrade for just{" "}
              <strong>₹{amount}</strong>.
            </>
          ) : (
            <>
              To access this exam, get the <strong>Full Mock Package</strong>{" "}
              for <strong>₹{amount}</strong> and unlock{" "}
              <strong>all mock exams</strong>.
            </>
          )}
        </Typography>

        <Box
          sx={{
            mt: 2,
            display: "inline-flex",
            alignItems: "baseline",
            gap: 0.5,
            px: 2.5,
            py: 0.75,
            borderRadius: 2,
            bgcolor: "#e9f7ee",
          }}
        >
          <Typography sx={{ fontSize: 28, fontWeight: 800, color: "#0f7a35" }}>
            ₹{amount}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: "#64748b" }}>
            {isTheme100 ? "one exam" : "all mock exams"}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2, textAlign: "left" }}>
            {error}
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1.5 }}>
        <Button
          fullWidth
          variant="outlined"
          onClick={handleClose}
          disabled={loading}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: 2,
            py: 1,
            color: "#475569",
            borderColor: "#cbd5e1",
            "&:hover": { borderColor: "#94a3b8", background: "#f8fafc" },
          }}
        >
          Cancel
        </Button>
        <Button
          fullWidth
          variant="contained"
          onClick={handlePay}
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={18} color="inherit" /> : null
          }
          sx={{
            textTransform: "none",
            fontWeight: 700,
            borderRadius: 2,
            py: 1,
            color: "#fff",
            background: "linear-gradient(90deg, #1fa84c 0%, #0f7a35 100%)",
            boxShadow: "0 2px 8px rgba(15,122,53,0.35)",
            "&:hover": {
              background: "linear-gradient(90deg, #189544 0%, #0c6a2d 100%)",
              boxShadow: "0 4px 12px rgba(15,122,53,0.45)",
            },
          }}
        >
          {loading ? "Please wait..." : "Pay Now"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}