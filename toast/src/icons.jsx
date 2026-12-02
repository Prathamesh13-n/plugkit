const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export const icons = {
  success: (
    <svg {...base}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
  error: (
    <svg {...base}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
  warning: (
    <svg {...base}>
      <path d="M12 7v6.5" />
      <path d="M12 17.2v.01" />
    </svg>
  ),
  info: (
    <svg {...base}>
      <path d="M12 11v6" />
      <path d="M12 7.2v.01" />
    </svg>
  ),
  default: (
    <svg {...base}>
      <path d="M6.5 17h11l-1.5-2v-4a4 4 0 0 0-8 0v4l-1.5 2z" />
      <path d="M10.2 20h3.6" />
    </svg>
  ),
  loading: (
    <svg {...base} className="pk-toast__spinner">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  ),
  close: (
    <svg {...base} width={14} height={14} strokeWidth={2.2}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
}
