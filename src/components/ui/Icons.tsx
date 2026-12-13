import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.5" y="2.5" width="19" height="19" stroke="currentColor" strokeWidth="1.75" />
      <line x1="2.5" y1="8.5" x2="21.5" y2="8.5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="11.5" y1="8.5" x2="11.5" y2="21.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14.5" y="12" width="4" height="6.5" fill="var(--accent)" />
    </svg>
  );
}

export function SearchIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" />
      <line x1="13.2" y1="13.2" x2="17.5" y2="17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function CopyIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <rect x="6.5" y="6.5" width="10" height="10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M13.5 6.5V3.5H3.5V13.5H6.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function CheckIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4 10.5L8 14.5L16 5.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
    </svg>
  );
}

export function DownloadIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M10 3V13M10 13L6 9M10 13L14 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <line x1="3.5" y1="16.5" x2="16.5" y2="16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function SunMoonIcon({ dark, size = 16 }: { dark: boolean; size?: number }) {
  return dark ? (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="3.75" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 2V4M10 16V18M2 10H4M16 10H18M4.3 4.3L5.7 5.7M14.3 14.3L15.7 15.7M15.7 4.3L14.3 5.7M5.7 14.3L4.3 15.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M15.8 12.2A6.5 6.5 0 0 1 7.8 4.2a6.5 6.5 0 1 0 8 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" />
    </svg>
  );
}

export function ReplayIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4.5 10a5.5 5.5 0 1 0 1.6-3.9L4 8.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <path d="M4 4.2V8.2H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function ExpandIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M3.5 8V3.5H8M12 3.5H16.5V8M16.5 12V16.5H12M8 16.5H3.5V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function CloseIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4.5 4.5L15.5 15.5M15.5 4.5L4.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function MenuIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <line x1="3" y1="6" x2="17" y2="6" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3" y1="10" x2="17" y2="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3" y1="14" x2="17" y2="14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function BookmarkIcon({ filled = false, size = 15 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} aria-hidden="true">
      <path d="M5 3.5H15V16.5L10 13.2L5 16.5V3.5Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function DesktopIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <rect x="2.5" y="3.5" width="15" height="10.5" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="7" y1="16.5" x2="13" y2="16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <line x1="10" y1="14" x2="10" y2="16.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function TabletIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="2.5" width="12" height="15" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8.5" y1="14.75" x2="11.5" y2="14.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function MobileIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <rect x="5.5" y="2.5" width="9" height="15" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8.75" y1="14.75" x2="11.25" y2="14.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}
