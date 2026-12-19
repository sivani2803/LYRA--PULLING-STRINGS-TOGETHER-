import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-lyra-forest text-lyra-ivory shadow-sm hover:bg-[#194a39] dark:bg-lyra-emerald dark:text-lyra-midnight dark:hover:bg-[#1ca284]',
        teal:
          'bg-lyra-emerald text-white shadow-sm hover:bg-[#12735d]',
        amber:
          'bg-lyra-amber text-lyra-midnight font-semibold shadow-sm hover:bg-[#eab034]',
        destructive:
          'bg-lyra-critical text-white shadow-sm hover:bg-[#ad3232]',
        outline:
          'border border-border bg-card text-foreground hover:bg-muted/70 hover:border-lyra-emerald/50',
        secondary:
          'bg-muted text-foreground hover:bg-muted/80',
        ghost:
          'hover:bg-muted/80 text-foreground',
        link:
          'text-lyra-emerald underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-11 px-6 text-sm font-semibold',
        xl: 'h-12 px-7 text-base font-semibold',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
