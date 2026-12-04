import { HINT } from "@/components/atoms/styles";

export const Hint = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <p className={`${HINT} ${className}`}>{children}</p>;
