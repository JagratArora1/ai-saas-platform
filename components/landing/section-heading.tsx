import { cn } from "@/lib/utils";

interface SectionHeadingProps {
    id: string;
    eyebrow: string;
    title: string;
    description?: string;
    className?: string;
}

export const SectionHeading = ({ id, eyebrow, title, description, className }: SectionHeadingProps) => (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
        <p className="text-sm font-semibold text-brand-ink">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
        </h2>
        {description && (
            <p className="mt-4 text-base text-muted-foreground text-pretty sm:text-lg">{description}</p>
        )}
    </div>
);
