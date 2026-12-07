import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function IconBase({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={props['aria-label'] ? undefined : true}
      {...props}
    >
      {children}
    </svg>
  );
}

export const SearchIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="11" cy="11" r="7.5" /><path d="m20 20-3.8-3.8" /></IconBase>
);
export const PlusIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M12 5v14M5 12h14" /></IconBase>
);
export const MapPinIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M12 21s-6.5-5.3-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.7 12 21 12 21Z" /><circle cx="12" cy="10.5" r="2.2" /></IconBase>
);
export const TagIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M12.5 3H5a2 2 0 0 0-2 2v7.5l8.7 8.7a2 2 0 0 0 2.8 0l6.7-6.7a2 2 0 0 0 0-2.8L12.5 3Z" /><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" /></IconBase>
);
export const CalendarIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="3" y="4.5" width="18" height="16.5" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 9.5h18" /></IconBase>
);
export const ClockIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></IconBase>
);
export const ShieldCheckIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M12 2.5 4.5 5.5v6c0 4.8 3.2 8.7 7.5 10 4.3-1.3 7.5-5.2 7.5-10v-6L12 2.5Z" /><path d="m9 12 2 2 4-4" /></IconBase>
);
export const AlertTriangleIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4.5M12 17h.01" /></IconBase>
);
export const LockIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 1 1 8 0v3.5" /></IconBase>
);
export const UnlockIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 7.6-1.7" /></IconBase>
);
export const CheckCircleIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="12" cy="12" r="9" /><path d="m8.5 12.2 2.4 2.4 4.8-5" /></IconBase>
);
export const XCircleIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="12" cy="12" r="9" /><path d="m15 9-6 6M9 9l6 6" /></IconBase>
);
export const TrashIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7" /><path d="M10 11v6M14 11v6" /></IconBase>
);
export const EditIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" /></IconBase>
);
export const UploadIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M17 8 12 3 7 8M12 3v12" /></IconBase>
);
export const ImageIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 16-5-5-6 6-2.5-2.5L3 19" /></IconBase>
);
export const UserIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="12" cy="8" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></IconBase>
);
export const UsersIcon = (p: IconProps) => (
  <IconBase {...p}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.5" /><path d="M21.5 20a5 5 0 0 0-4-4.9" /></IconBase>
);
export const ChartBarIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8" /></IconBase>
);
export const ClipboardListIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4" /></IconBase>
);
export const InboxIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7l-2 7H6l-2-7Z" /><path d="M4 13h4.5l1.5 2.5h4L15.5 13H20" /></IconBase>
);
export const LogOutIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></IconBase>
);
export const ArrowRightIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M5 12h14M13 6l6 6-6 6" /></IconBase>
);
export const ArrowLeftIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></IconBase>
);
export const FilterIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z" /></IconBase>
);
export const CloseIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M18 6 6 18M6 6l12 12" /></IconBase>
);
export const MenuIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M4 7h16M4 12h16M4 17h16" /></IconBase>
);
export const PhoneIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M5.5 4h3.2l1.6 4-2 1.5a11 11 0 0 0 6.2 6.2l1.5-2 4 1.6v3.2a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 4 5.6 1.5 1.5 0 0 1 5.5 4Z" /></IconBase>
);
export const MailIcon = (p: IconProps) => (
  <IconBase {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6 8.5-6" /></IconBase>
);
export const BuildingIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 11h4v10M2 21h20M8 7h2M12 7h2M8 11h2M12 11h2M8 15h2M12 15h2" /></IconBase>
);
export const PrinterIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M6 9V4h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="7" /></IconBase>
);
export const EyeOffIcon = (p: IconProps) => (
  <IconBase {...p}><path d="M3 3l18 18M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5M9.9 5.2A10.2 10.2 0 0 1 12 5c5 0 9 3.6 10 7-.4 1.3-1.2 2.6-2.3 3.7M6.3 6.3C4.3 7.6 2.7 9.6 2 12c1 3.4 5 7 10 7 1.6 0 3.1-.4 4.5-1" /></IconBase>
);
export const GoogleIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.2 14.3A7.2 7.2 0 0 1 4.8 12c0-.8.1-1.6.4-2.3V6.6H1.2A12 12 0 0 0 0 12c0 1.9.5 3.8 1.2 5.4l4-3.1Z" />
    <path fill="#EA4335" d="M12 4.7c1.8 0 3.4.6 4.6 1.8l3.4-3.4A11.9 11.9 0 0 0 12 0 12 12 0 0 0 1.2 6.6l4 3.1c1-2.9 3.7-5 6.8-5Z" />
  </svg>
);

export function CategoryIcon({ icon, size = 18 }: { icon?: string | null; size?: number }) {
  switch (icon) {
    case 'electronics':
      return (
        <IconBase size={size}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M2 20h20" />
        </IconBase>
      );
    case 'documents':
      return (
        <IconBase size={size}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="8.5" cy="11.5" r="2" />
          <path d="M13 10h5M13 14h4" />
        </IconBase>
      );
    case 'wallet':
      return (
        <IconBase size={size}>
          <path d="M3 7a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
          <path d="M16 12h4" />
          <circle cx="16.5" cy="12" r="1" fill="currentColor" />
        </IconBase>
      );
    case 'keys':
      return (
        <IconBase size={size}>
          <circle cx="8" cy="14.5" r="4" />
          <path d="m11 11.5 8.5-8.5M16 6l2.5 2.5M18.5 3.5 21 6" />
        </IconBase>
      );
    case 'bag':
      return (
        <IconBase size={size}>
          <path d="M5 10a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-9Z" />
          <path d="M9 6V4.5a3 3 0 0 1 6 0V6M8 14h8" />
        </IconBase>
      );
    case 'parking':
      return (
        <IconBase size={size}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M9.5 15V9h3.2a2.1 2.1 0 0 1 0 4.2H9.5" />
        </IconBase>
      );
    case 'clothing':
      return (
        <IconBase size={size}>
          <path d="M6.5 4.5 9 3a3 3 0 0 0 6 0l2.5 1.5L21 8l-2.5 3.5L16 10v10H8V10l-2.5 1.5L3 8l3.5-3.5Z" />
        </IconBase>
      );
    default:
      return <TagIcon size={size} />;
  }
}
