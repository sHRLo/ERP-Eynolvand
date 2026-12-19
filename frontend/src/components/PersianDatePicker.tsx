"use client";

import { useRef } from "react";
import DatePicker, {
  DateObject,
} from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import { Box, TextField } from "@mui/material";

interface PersianDatePickerProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  fullWidth?: boolean;
  size?: "small" | "medium";
  helperText?: string;
  required?: boolean;
}

function isoToDateObject(iso: string): DateObject | undefined {
  if (!iso) return undefined;

  const parts = iso.split("-");
  if (parts.length !== 3) return undefined;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day)
  ) {
    return undefined;
  }

  return new DateObject({
    year,
    month,
    day,
    calendar: gregorian,
  });
}

export default function PersianDatePicker({
  label,
  value,
  onChange,
  fullWidth = false,
  size = "small",
  helperText,
  required = false,
}: PersianDatePickerProps) {
  const anchorRef = useRef<HTMLDivElement>(null);

  const handleChange = (
    date: DateObject | DateObject[] | null,
  ) => {
    if (!date) {
      onChange("");
      return;
    }

    const single = Array.isArray(date) ? date[0] : date;
    if (!single) {
      onChange("");
      return;
    }

    const g = single.convert(gregorian);
    const year = g.year;
    const month = String(g.month.number).padStart(2, "0");
    const day = String(g.day).padStart(2, "0");

    onChange(`${year}-${month}-${day}`);
  };

  const selectedDate = isoToDateObject(value);

  return (
    <Box
      ref={anchorRef}
      sx={{ width: fullWidth ? "100%" : "auto" }}
    >
      <DatePicker
        value={selectedDate}
        onChange={handleChange}
        calendar={persian}
        locale={persian_fa}
        calendarPosition="bottom-right"
        portal
        render={(value, openCalendar) => (
          <TextField
            value={value}
            onClick={openCalendar}
            label={label}
            size={size}
            fullWidth={fullWidth}
            required={required}
            helperText={helperText}
            slotProps={{
              input: {
                readOnly: true,
                sx: { cursor: "pointer" },
              },
            }}
          />
        )}
      />
    </Box>
  );
}