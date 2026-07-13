import { ButtonHTMLAttributes, ReactNode } from "react";
import clsx from "clsx";

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    className?: string;
}

export default function SecondaryButton({
    children,
    className,
    ...props
}: SecondaryButtonProps) {
    return (
        <button className={clsx("btn-secondary", className)} {...props}>
            {children}
        </button>
    );
}