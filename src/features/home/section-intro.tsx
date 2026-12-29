type SectionIntroProps = { title: string; children?: string };

export function SectionIntro({ title, children }: SectionIntroProps) {
  return (
    <div className="max-w-4xl">
      <h2 className="font-heading text-4xl leading-none font-extrabold md:text-6xl">
        {title}
      </h2>
      {children && (
        <p className="mt-5 max-w-3xl text-lg text-pretty md:text-xl">
          {children}
        </p>
      )}
    </div>
  );
}
