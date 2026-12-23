"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch by waiting until mounted
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  // To prevent hydration errors, we render a consistent structure on server and client
  // On server (mounted=false), we render a neutral placeholder
  if (!mounted) {
    return (
      <Button 
        variant="ghost" 
        size="icon" 
        disabled
        className="relative border-2 border-foreground/20 rounded-full h-10 w-10 overflow-hidden flex items-center justify-center shrink-0 z-0 opacity-50"
      >
        <div className="h-4 w-4 rounded-full bg-muted animate-pulse" />
      </Button>
    )
  }

  return (
    <Button 
      variant="ghost" 
      size="icon" 
      onClick={toggleTheme} 
      className="relative border-2 border-foreground rounded-full h-10 w-10 overflow-hidden flex items-center justify-center shrink-0 z-0 shadow-sm bg-background hover:bg-accent transition-all"
    >
      <Sun className={cn(
        "h-[1.2rem] w-[1.2rem] transition-all",
        theme === "dark" ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
        "text-primary"
      )} />
      <Moon className={cn(
        "absolute h-[1.2rem] w-[1.2rem] transition-all",
        theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0",
        "text-primary"
      )} />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
