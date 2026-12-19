import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  direction: "rtl",
  palette: {
    mode: "light",
    primary: {
      main: "#35251B",
      dark: "#21140D",
      light: "#73563F",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#C96F45",
      dark: "#9E4B2D",
      light: "#F0B991",
      contrastText: "#21140D",
    },
    error: {
      main: "#EF4444",
    },
    warning: {
      main: "#F59E0B",
    },
    info: {
      main: "#0EA5E9",
    },
    success: {
      main: "#10B981",
    },
    background: {
      default: "#FBF7F1",
      paper: "#FFFDFC",
    },
    text: {
      primary: "#35251B",
      secondary: "#806E60",
    },
    divider: "#E9DDD1",
  },
  typography: {
    fontFamily: '"Yekan Bakh", Tahoma, Arial, sans-serif',
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 18,
  },
  components: {
    // -----------------------------------------------------
    // استایل سراسری فیلدهای ورودی (TextField و Select)
    // -----------------------------------------------------
    MuiInputBase: {
      styleOverrides: {
        root: {
          fontSize: 14,
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: 13,
          fontWeight: 600,
          color: "#806E60",
          "&.Mui-focused": {
            color: "#C96F45",
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "standard", // پیش‌فرض همه فیلدها خط‌دار (سبک Odoo)
      },
    },
    MuiSelect: {
      defaultProps: {
        variant: "standard", 
      },
    },
    MuiFormControl: {
      defaultProps: {
        variant: "standard",
      },
    },
    // -----------------------------------------------------
    // استایل سراسری دکمه‌ها
    // -----------------------------------------------------
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "none",
          "& .MuiButton-startIcon": {
            marginRight: 0,
            marginLeft: "8px",
          },
          "& .MuiButton-endIcon": {
            marginLeft: 0,
            marginRight: "8px",
          },
          "&:hover": {
            boxShadow: "none",
          },
        },
        contained: {
          minHeight: 40,
          padding: "8px 24px",
          boxShadow: "0 8px 18px rgba(201,111,69,0.20)",
          "&:hover": {
            boxShadow: "0 10px 24px rgba(201,111,69,0.26)",
          },
        },
        outlined: {
          minHeight: 40,
        },
      },
    },
    // -----------------------------------------------------
    // استایل سراسری کارت‌ها (Paper)
    // -----------------------------------------------------
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 16,
        },
        elevation0: {
          border: "1px solid #E9DDD1",
          boxShadow: "0 1px 2px rgba(53,37,27,0.04)",
        },
      },
    },
    // -----------------------------------------------------
    // استایل سراسری جدول‌ها
    // -----------------------------------------------------
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: 12,
          borderBottom: "1px solid #E9DDD1",
        },
        head: {
          fontWeight: 700,
          fontSize: 11,
          backgroundColor: "#F8FAFC",
        },
      },
    },
    // -----------------------------------------------------
    // استایل چیپ‌ها (Chips)
    // -----------------------------------------------------
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  },
});

export default theme;