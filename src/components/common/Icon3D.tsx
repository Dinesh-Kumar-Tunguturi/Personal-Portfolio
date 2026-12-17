import React from 'react';
import {
  BookOpen,
  Brain,
  Briefcase,
  Buildings,
  ChartLineUp,
  CheckCircle,
  CloudArrowUp,
  Code,
  Compass,
  Cpu,
  CreditCard,
  CurrencyCircleDollar,
  Database,
  EnvelopeSimple,
  ForkKnife,
  GithubLogo,
  Globe,
  GraduationCap,
  Lightning,
  LinkedinLogo,
  LockKey,
  MagnifyingGlass,
  Phone,
  RocketLaunch,
  ShieldCheck,
  Sparkle,
  Stack,
  TerminalWindow,
  UserCircle,
  UsersThree,
  VideoCamera,
  Wrench,
  type IconProps,
} from '@phosphor-icons/react';

export type Icon3DName =
  | 'code'
  | 'terminal'
  | 'database'
  | 'credit-card'
  | 'shield'
  | 'brain'
  | 'wrench'
  | 'lightning'
  | 'graduation'
  | 'book'
  | 'briefcase'
  | 'buildings'
  | 'rocket'
  | 'cpu'
  | 'phone'
  | 'email'
  | 'linkedin'
  | 'github'
  | 'users'
  | 'pantry'
  | 'globe'
  | 'video'
  | 'chart'
  | 'sparkle'
  | 'stack'
  | 'cloud'
  | 'lock'
  | 'check'
  | 'compass'
  | 'user'
  | 'currency'
  | 'search';

const ICON_MAP: Record<Icon3DName, React.ComponentType<IconProps>> = {
  code: Code,
  terminal: TerminalWindow,
  database: Database,
  'credit-card': CreditCard,
  shield: ShieldCheck,
  brain: Brain,
  wrench: Wrench,
  lightning: Lightning,
  graduation: GraduationCap,
  book: BookOpen,
  briefcase: Briefcase,
  buildings: Buildings,
  rocket: RocketLaunch,
  cpu: Cpu,
  phone: Phone,
  email: EnvelopeSimple,
  linkedin: LinkedinLogo,
  github: GithubLogo,
  users: UsersThree,
  pantry: ForkKnife,
  globe: Globe,
  video: VideoCamera,
  chart: ChartLineUp,
  sparkle: Sparkle,
  stack: Stack,
  cloud: CloudArrowUp,
  lock: LockKey,
  check: CheckCircle,
  compass: Compass,
  user: UserCircle,
  currency: CurrencyCircleDollar,
  search: MagnifyingGlass,
};

export interface Icon3DProps {
  name: Icon3DName;
  accent?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  theme?: 'dark' | 'light';
  float?: boolean;
  className?: string;
}

const SIZE_PX: Record<NonNullable<Icon3DProps['size']>, number> = {
  sm: 18,
  md: 22,
  lg: 28,
  xl: 34,
};

/**
 * Multi-layered 3D extruded React icon badge using @phosphor-icons/react duotone geometry.
 * Sits on distinct Z-planes inside preserve-3d parent cards and lifts forward on hover.
 */
export function Icon3D({
  name,
  accent = '#ff6824',
  size = 'md',
  theme = 'dark',
  float = false,
  className = '',
}: Icon3DProps) {
  const IconComp = ICON_MAP[name] ?? Sparkle;

  return (
    <span
      className={`icon3d icon3d--${size} icon3d--${theme} ${float ? 'icon3d--float' : ''} ${className}`.trim()}
      style={{ '--icon3d-accent': accent } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="icon3d__depth" />
      <span className="icon3d__prism" />
      <span className="icon3d__glint" />
      <span className="icon3d__glyph">
        <IconComp size={SIZE_PX[size]} weight="duotone" />
      </span>
    </span>
  );
}
