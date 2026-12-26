interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
  dark?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  dark = false,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className={`flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em] ${
          dark ? "text-[#9AD6BB]" : "text-healing"
        }`}
      >
        {!dark && <span className="h-2 w-2 rounded-full bg-healing" aria-hidden="true" />}
        {eyebrow}
      </p>
      <h2
        className={`mt-3 font-serif text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl ${
          dark ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {lead && (
        <p className={`mt-4 leading-7 ${dark ? "text-slate-300" : "text-body"}`}>{lead}</p>
      )}
    </div>
  );
}
