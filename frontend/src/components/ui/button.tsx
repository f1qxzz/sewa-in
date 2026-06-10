import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A96F44] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#A96F44] to-[#D6B477] text-white hover:from-[#8C5A36] hover:to-[#B89450] shadow-lg shadow-[#A96F44]/20",
        destructive:
          "bg-[#E07060] text-white hover:bg-[#C46050]",
        outline:
          "border border-[#D6B477]/30 bg-white/80 hover:bg-[#F2ECB6]/30 hover:text-[#3B2A1E]",
        secondary:
          "bg-[#F8F3E8] text-[#3B2A1E] hover:bg-[#F2ECB6]/50",
        ghost: "hover:bg-[#F2ECB6]/30 hover:text-[#3B2A1E]",
        link: "text-[#A96F44] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = "Button"

export { Button, buttonVariants }
