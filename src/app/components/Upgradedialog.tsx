"use client";

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
} from "@mui/material";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import { useRouter } from "next/navigation";

const THEME_100_PRICE = 99;
const MOCK_PACKAGE_PRICE = 999;

interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
  /** Name of the exam the student clicked */
  examTitle?: string;
  /** true = theme-100 practice exam (Rs 99), false = mock package (Rs 999) */
  isTheme100?: boolean;
  /** Where Pay Now goes for now (replace with Razorpay later) */
  redirectTo?: string;
}

export default function UpgradeDialog({
  open,
  onClose,
  examTitle,
  isTheme100 = false,
  redirectTo = "/pricing",
}: UpgradeDialogProps) {
  const router = useRouter();

  const amount = isTheme100 ? THEME_100_PRICE : MOCK_PACKAGE_PRICE;
  const heading = isTheme100 ? "Unlock this exam" : "Unlock the Full Mock Package";

  const handlePay = () => {
    onClose();
    router.push(redirectTo); // TODO: open Razorpay here
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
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
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5, gap: 1.5 }}>
        <Button
          fullWidth
          variant="outlined"
          onClick={onClose}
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
          Pay Now
        </Button>
      </DialogActions>
    </Dialog>
  );
}