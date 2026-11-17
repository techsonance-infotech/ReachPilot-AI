import Image from "next/image";

export default function HeroImage() {
  return (
    <div className="w-none relative">
      <div className="absolute -z-10 w-full">
        <Image
          priority
          src="/homepage/envelopes.png"
          alt="Hero image"
          width={826}
          height={968}
          style={{ marginLeft: "65%", marginTop: "-10%" }}
        />
      </div>
    </div>
  );
}
