type TrumbleLogoProps = {
  className?: string;
};

export default function TrumbleLogo({ className = "" }: TrumbleLogoProps) {
  return (
    <div className={`inline-flex flex-col text-left items-start justify-start font-heading font-extrabold uppercase leading-[0.85] tracking-tight select-none shrink-0 ${className}`}>
      <span className="text-foreground text-left block w-full">TRUMBLE</span>
      <span className="text-primary text-left block w-full">MEDIA</span>
    </div>
  );
}
