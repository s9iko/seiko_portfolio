export default function CloudLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="125 115 630 430"
      fill="none"
      stroke="#fff"
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path
        className="fill-crimson"
        d="M140 335c25 30 75 30 110-10 25-22 45-27 65-25-5-65 40-115 113-100 27-80 162-90 194 10 78-10 123 55 118 125-5 85-60 125-130 115-5 65-100 100-160 35-50 65-145 45-155-15-80 15-130-40-155-135Z"
      />
      <path d="M428 200c-28 35-3 95 52 97 45 1 65-37 42-75M610 450c-40-15-55-65-30-95 15-20 40-25 52-13M295 470c-10-45 15-85 55-83 30 3 45 23 42 43" />
    </svg>
  );
}
