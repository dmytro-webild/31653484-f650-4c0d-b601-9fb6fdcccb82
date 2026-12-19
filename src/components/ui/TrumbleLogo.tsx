type TrumbleLogoProps = {
  className?: string;
};

export default function TrumbleLogo({ className = "" }: TrumbleLogoProps) {
  return (
    <div className={`inline-flex flex-col text-left font-heading font-extrabold uppercase leading-[0.85] tracking-tight select-none ${className}`}>
      <span className="text-white">TRUMBLE</span>
      <span className="text-[#FF5A1F]">MEDIA</span>
    </div>
  );
}
