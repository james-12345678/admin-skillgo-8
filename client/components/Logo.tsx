interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function Logo({ size = "md", className = "" }: LogoProps) {
  const sizeMap = {
    sm: "h-6",
    md: "h-10",
    lg: "h-14",
    xl: "h-20",
  };

  return (
    <img
      src="https://cdn.builder.io/api/v1/image/assets%2F94dff7cad6ef4014adb5b20e775205a1%2Fe8745d2374874b87b1662b28570d31bb?format=webp&width=800&height=1200"
      alt="SkillGo"
      className={`${sizeMap[size]} object-contain ${className}`}
    />
  );
}
