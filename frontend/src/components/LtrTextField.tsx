"use client";

import { TextField, TextFieldProps } from "@mui/material";

type LtrTextFieldProps = TextFieldProps;

/**
 * A TextField that always renders its input LTR,
 * while keeping the label and helper text RTL.
 *
 * Use for: invoice numbers, tracking codes, national IDs,
 * mobile numbers, barcodes, and any Latin-script input.
 */
export default function LtrTextField(props: LtrTextFieldProps) {
  return (
    <TextField
      {...props}
      slotProps={{
        ...props.slotProps,
        inputLabel: {
          shrink: true,
          ...(typeof props.slotProps?.inputLabel === "object"
            ? props.slotProps.inputLabel
            : {}),
        },
        htmlInput: {
          ...(typeof props.slotProps?.htmlInput === "object"
            ? props.slotProps.htmlInput
            : {}),
          dir: "ltr",
          style: {
            ...(typeof props.slotProps?.htmlInput === "object" &&
            props.slotProps.htmlInput.style
              ? props.slotProps.htmlInput.style
              : {}),
            textAlign: "left",
          },
        },
      }}
      sx={{
        ...props.sx,
        "& .MuiInputBase-input": {
          direction: "ltr",
          textAlign: "left",
        },
      }}
    />
  );
}