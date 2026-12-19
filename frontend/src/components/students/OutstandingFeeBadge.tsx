import type { BadgeVariant, FeeBadgeTone } from '../../types/dashboard';
import { StatusBadge } from '../StatusBadge';

interface OutstandingFeeBadgeProps {
  label: string;
  tone: FeeBadgeTone;
}

const FEE_VARIANT_MAP: Record<FeeBadgeTone, BadgeVariant> = {
  paid: 'success',
  clear: 'neutral',
  overdue: 'danger',
  pending: 'warning',
};

/**
 * Right-aligned colored balance badge for student membership and locker dues.
 */
export function OutstandingFeeBadge({ label, tone }: OutstandingFeeBadgeProps) {
  return <StatusBadge label={label} variant={FEE_VARIANT_MAP[tone]} className="tabular-nums" />;
}
