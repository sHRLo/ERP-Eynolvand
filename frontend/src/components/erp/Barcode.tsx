"use client";

const L_CODE: Record<string, string> = {
  "0": "0001101", "1": "0011001", "2": "0010011", "3": "0111101",
  "4": "0100011", "5": "0110001", "6": "0101111", "7": "0111011",
  "8": "0110111", "9": "0001011",
};

const G_CODE: Record<string, string> = {
  "0": "0100111", "1": "0110011", "2": "0011011", "3": "0100001",
  "4": "0011101", "5": "0111001", "6": "0000101", "7": "0010001",
  "8": "0001001", "9": "0010111",
};

const R_CODE: Record<string, string> = {
  "0": "1110010", "1": "1100110", "2": "1101100", "3": "1000010",
  "4": "1011100", "5": "1001110", "6": "1010000", "7": "1000100",
  "8": "1001000", "9": "1110100",
};

const PARITY: Record<string, string> = {
  "0": "LLLLLL", "1": "LLGLGG", "2": "LLGGLG", "3": "LLGGGL",
  "4": "LGLLGG", "5": "LGGLLG", "6": "LGGGLL", "7": "LGLGLG",
  "8": "LGLGGL", "9": "LGGLGL",
};

function buildBars(code: string): string {
  const first = code[0];
  const left = code.slice(1, 7);
  const right = code.slice(7, 13);
  const parity = PARITY[first];

  let bits = "101";
  for (let i = 0; i < 6; i++) {
    const digit = left[i];
    bits += parity[i] === "L" ? L_CODE[digit] : G_CODE[digit];
  }
  bits += "01010";
  for (let i = 0; i < 6; i++) {
    bits += R_CODE[right[i]];
  }
  bits += "101";
  return bits;
}

interface BarcodeProps {
  value: string;
  width?: number;
  height?: number;
  showText?: boolean;
}

export function Barcode({
  value,
  width = 200,
  height = 70,
  showText = true,
}: BarcodeProps) {
  if (!value || !/^\d{13}$/.test(value)) {
    return null;
  }

  const bits = buildBars(value);
  const barUnit = width / bits.length;
  const barHeight = showText ? height - 16 : height;

  const bars: React.ReactNode[] = [];
  let x = 0;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === "1") {
      bars.push(
        <rect
          key={i}
          x={x}
          y={0}
          width={barUnit}
          height={barHeight}
          fill="#000000"
        />,
      );
    }
    x += barUnit;
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {bars}
      {showText ? (
        <text
          x={width / 2}
          y={height - 3}
          textAnchor="middle"
          fontSize={11}
          fontFamily="monospace"
          fill="#000000"
        >
          {value}
        </text>
      ) : null}
    </svg>
  );
}
