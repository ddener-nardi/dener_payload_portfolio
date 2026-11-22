"use client";
import { tv, type VariantProps } from "tailwind-variants";
import { usePortfolioMotion } from "../motion/PortfolioMotion";
import { Arrow } from "./Arrow";

const action = tv({
  base: "action-link focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-cream",
  variants: {
    variant: {
      circle: "action-circle bg-cream text-deep",
      text: "action-text text-cream",
      pill: "action-pill bg-cream text-deep",
      plain: "",
    },
    unavailable: { true: "cursor-not-allowed", false: "cursor-pointer" },
  },
  defaultVariants: { variant: "text", unavailable: false },
});
type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  label?: string;
} & VariantProps<typeof action>;
export function ActionLink({
  href,
  children,
  variant = "text",
  className,
  label,
}: Props) {
  const { navigate, isAvailable } = usePortfolioMotion();
  const available = isAvailable(href);
  const contents =
    variant === "circle" ? (
      <>
        <Arrow diagonal className="h-6 w-6" />
        <span>{children}</span>
      </>
    ) : (
      <>
        <span>{children}</span>
        <Arrow diagonal className="h-4 w-4" />
      </>
    );
  if (!available)
    return (
      <button
        type="button"
        className={action({ variant, unavailable: true, className })}
        aria-disabled="true"
        title="Esta seção será implementada após a validação da hero"
        onClick={() =>
          window.dispatchEvent(new CustomEvent("portfolio:pending-section"))
        }
      >
        {contents}
      </button>
    );
  return (
    <a
      href={href}
      aria-label={label}
      className={action({ variant, className })}
      onClick={(e) => {
        if (href.startsWith("#") && !e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          navigate(href);
        }
      }}
    >
      {contents}
    </a>
  );
}
