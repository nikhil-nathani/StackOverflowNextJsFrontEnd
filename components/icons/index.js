export function Logo({ size = 28, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      {...props}
    >
      <rect width="32" height="32" rx="8" fill="var(--accent-fill)" />
      <rect
        x="11"
        y="8"
        width="10"
        height="4"
        rx="2"
        fill="var(--accent-fill-fg)"
      />
      <rect
        x="8"
        y="14"
        width="16"
        height="4"
        rx="2"
        fill="var(--accent-fill-fg)"
      />
      <rect
        x="5"
        y="20"
        width="22"
        height="4"
        rx="2"
        fill="var(--accent-fill-fg)"
      />
    </svg>
  )
}
