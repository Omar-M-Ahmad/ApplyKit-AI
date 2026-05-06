"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button";

type ThemeMode = "light" | "dark" | "system";

export function ThemeToggle({ label }: { label: string }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = getStoredThemeMode();
    const nextTheme = resolveTheme(stored);
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    window.localStorage.setItem("applykit-theme", nextTheme);
    window.localStorage.setItem("applykit:preferred-theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }

  return (
    <Button type="button" aria-label={label} variant="secondary" size="icon" onClick={toggleTheme}>
      {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </Button>
  );
}

function getStoredThemeMode(): ThemeMode {
  const preferred = window.localStorage.getItem("applykit:preferred-theme");
  if (preferred === "light" || preferred === "dark" || preferred === "system") return preferred;

  const legacy = window.localStorage.getItem("applykit-theme");
  return legacy === "dark" ? "dark" : "light";
}

function resolveTheme(mode: ThemeMode) {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return mode;
}
