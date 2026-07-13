import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    className?: string;
}

export default function PrimaryButton({
    children,
    className,
    ...props
}: PrimaryButtonProps) {
    return (
        <button className={clsx("btn-primary", className)} {...props}>
            {children}
        </button>
    );
}