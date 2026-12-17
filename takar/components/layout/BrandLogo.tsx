import Image from "next/image";
import wordmark from "@/public/logo.png";

export function BrandLogo() {
  return (
    <Image
      src={wordmark}
      alt="LabaLokal"
      sizes="(min-width: 640px) 144px, 128px"
      className="block h-auto w-32 max-w-full sm:w-36"
    />
  );
}
