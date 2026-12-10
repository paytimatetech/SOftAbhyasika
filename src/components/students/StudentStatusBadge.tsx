import type { BadgeVariant, StudentStatus } from '../../types/dashboard';
import { StatusBadge } from '../StatusBadge';

interface StudentStatusBadgeProps {
  status: StudentStatus;
}

const STATUS_VARIANT_MAP: Record<StudentStatus, BadgeVariant> = {
  Active: 'success',
  Paused: 'warning',
  Enquiry: 'blue',
  Expired: 'danger',
};

/**
 * Reusable status pill tailored to student lifecycle states.
 */
export function StudentStatusBadge({ status }: StudentStatusBadgeProps) {
  return <StatusBadge label={status} variant={STATUS_VARIANT_MAP[status]} dot />;
}
