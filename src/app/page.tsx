"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Operator = "+" | "-" | "×" | "÷";
type ButtonVariant = "default" | "primary" | "secondary" | "accent";

type ButtonConfig =
  | { label: string; variant?: Exclude<ButtonVariant, "default">; span?: number }
  | string;

const operatorMap: Record<Operator, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => (b === 0 ? NaN : a / b),
};

const integerFormatter = new Intl.NumberFormat("en-US");

const formatDisplay = (value: string): string => {
  const trimmed = value === "" ? "0" : value;
  if (!trimmed.includes(".")) {
    const numeric = Number(trimmed);
    if (!Number.isFinite(numeric)) return "0";
    return integerFormatter.format(numeric);
  }

  const isNegative = trimmed.startsWith("-");
  const [rawInteger, rawFraction = ""] = trimmed.replace("-", "").split(".");
  const integerNumber = Number(rawInteger || "0");
  const formattedInteger = integerFormatter.format(integerNumber);
  const integerPart = isNegative
    ? `-${formattedInteger === "0" && rawInteger === "" ? "" : formattedInteger}`
    : formattedInteger;
  return `${integerPart}.${rawFraction}`;
};

export default function Home() {
  const [currentValue, setCurrentValue] = useState<string>("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [pendingOperator, setPendingOperator] = useState<Operator | null>(null);
  const [overwrite, setOverwrite] = useState<boolean>(true);

  const buttons = useMemo<ButtonConfig[]>(
    () => [
      { label: "AC", variant: "secondary" },
      { label: "±", variant: "secondary" },
      { label: "%", variant: "secondary" },
      { label: "÷", variant: "accent" },
      "7",
      "8",
      "9",
      { label: "×", variant: "accent" },
      "4",
      "5",
      "6",
      { label: "-", variant: "accent" },
      "1",
      "2",
      "3",
      { label: "+", variant: "accent" },
      { label: "0", span: 2 },
      ".",
      { label: "=", variant: "primary" },
    ],
    []
  );

  const resolve = useCallback(
    (nextOperator: Operator | null) => {
      const nextValue = Number(currentValue);
      if (previousValue === null || pendingOperator === null) {
        setPreviousValue(nextValue);
        setPendingOperator(nextOperator);
        setOverwrite(true);
        return;
      }

      const operation = operatorMap[pendingOperator];
      const result = operation(previousValue, nextValue);
      const safeResult = Number.isFinite(result) ? result : 0;
      const normalized = Number.isInteger(safeResult)
        ? safeResult.toString()
        : parseFloat(safeResult.toFixed(10)).toString();
      setCurrentValue(normalized);
      setPreviousValue(safeResult);
      setPendingOperator(nextOperator);
      setOverwrite(true);
    },
    [currentValue, pendingOperator, previousValue]
  );

  const handleInput = useCallback(
    (value: string) => {
      if (/^[0-9]$/.test(value)) {
        setCurrentValue((prev) => {
          if (overwrite || prev === "0") {
            setOverwrite(false);
            return value;
          }
          if (prev.replace("-", "").replace(".", "").length >= 12) return prev;
          return `${prev}${value}`;
        });
        return;
      }

      switch (value) {
        case ".":
          setCurrentValue((prev) => {
            if (overwrite) {
              setOverwrite(false);
              return "0.";
            }
            if (prev.includes(".")) return prev;
            return `${prev}.`;
          });
          break;
        case "AC":
          setCurrentValue("0");
          setPreviousValue(null);
          setPendingOperator(null);
          setOverwrite(true);
          break;
        case "±":
          setCurrentValue((prev) => {
            if (prev === "0") return prev;
            return prev.startsWith("-") ? prev.slice(1) : `-${prev}`;
          });
          break;
        case "%":
          setCurrentValue((prev) => {
            const numeric = Number(prev);
            const percent = numeric / 100;
            return Number.isInteger(percent)
              ? percent.toString()
              : parseFloat(percent.toFixed(10)).toString();
          });
          setOverwrite(true);
          break;
        case "=":
          resolve(null);
          break;
        case "+":
        case "-":
        case "×":
        case "÷":
          resolve(value);
          break;
        default:
          break;
      }
    },
    [overwrite, resolve]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        handleInput(key);
        return;
      }

      if (key === "Enter" || key === "=") {
        event.preventDefault();
        handleInput("=");
        return;
      }

      if (key === "Backspace") {
        event.preventDefault();
        setCurrentValue((prev) => {
          if (overwrite) return prev;
          const next = prev.slice(0, -1);
          if (next === "" || next === "-") return "0";
          return next;
        });
        return;
      }

      if (key === ".") {
        event.preventDefault();
        handleInput(".");
        return;
      }

      if (["+",
        "-",
        "*",
        "/"].includes(key)) {
        event.preventDefault();
        const mapped: Record<string, Operator> = {
          "+": "+",
          "-": "-",
          "*": "×",
          "/": "÷",
        };
        handleInput(mapped[key]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleInput, overwrite]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-50">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#3b82f6,_transparent_55%),radial-gradient(circle_at_bottom,_#10b981,_transparent_60%)] opacity-75" />
      <div className="relative z-10 flex w-full max-w-md flex-col gap-6 rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.95)] backdrop-blur-xl">
        <header className="flex flex-col gap-1">
          <span className="text-xs uppercase tracking-[0.35em] text-slate-400">
            Aurora
          </span>
          <h1 className="text-2xl font-semibold text-white">Modern Calculator</h1>
        </header>
        <section className="rounded-2xl bg-slate-900 p-6 text-right shadow-inner shadow-black/40">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">
            Result
          </p>
          <p className="mt-2 text-4xl font-light text-white">
            {formatDisplay(currentValue)}
          </p>
        </section>
        <section className="grid grid-cols-4 gap-3">
          {buttons.map((config) => {
            const button =
              typeof config === "string"
                ? { label: config, variant: "default" as ButtonVariant, span: 1 }
                : { variant: "default" as ButtonVariant, span: 1, ...config };
            const baseStyles =
              "relative overflow-hidden rounded-2xl px-4 py-5 text-lg font-medium transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";
            const styleMap: Record<ButtonVariant, string> = {
              default:
                "bg-slate-800/80 text-slate-100 hover:scale-[1.015] hover:bg-slate-700/80 active:scale-[0.98]",
              secondary:
                "bg-slate-700/80 text-slate-200 hover:bg-slate-600/80 hover:scale-[1.015] active:scale-[0.98]",
              accent:
                "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/30 hover:scale-[1.015] active:scale-[0.97]",
              primary:
                "bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98]",
            };

            return (
              <button
                key={button.label}
                type="button"
                className={`${baseStyles} ${styleMap[button.variant]} ${
                  button.span === 2 ? "col-span-2" : ""
                }`}
                onClick={() => handleInput(button.label)}
              >
                <span className="relative z-10">{button.label}</span>
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
}
