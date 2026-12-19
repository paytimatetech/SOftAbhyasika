import { Lock, Shield, Users } from 'lucide-react';
import { PERMISSION_CATALOG } from '../../data/mockRolesPermissions';
import type { StaffRoleTemplate } from '../../types/dashboard';

interface RoleTemplateCardProps {
  role: StaffRoleTemplate;
  isSelected: boolean;
  onSelect: (roleId: string) => void;
}

/**
 * Selectable role summary card showing assigned staff count and enabled permissions ratio.
 */
export function RoleTemplateCard({
  role,
  isSelected,
  onSelect,
}: RoleTemplateCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role.id)}
      className={`flex w-full flex-col justify-between rounded-[15px] border p-4 text-left transition-all ${
        isSelected
          ? 'border-[#101828] bg-[#101828] text-white shadow-[0_6px_16px_rgba(16,24,40,0.16)]'
          : 'border-[#EAECF0] bg-white text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:border-[#2684E8]'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
                isSelected ? 'bg-white/15 text-white' : 'bg-[#F2F4F7] text-[#101828]'
              }`}
            >
              {role.isSystemLocked ? (
                <Lock className="h-4 w-4" strokeWidth={1.9} />
              ) : (
                <Shield className="h-4 w-4" strokeWidth={1.9} />
              )}
            </span>

            <div>
              <h3 className="text-[13.5px] font-semibold leading-tight">{role.name}</h3>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                  isSelected
                    ? 'bg-white/15 text-[#D0D5DD]'
                    : 'bg-[#EFF8FF] text-[#175CD3]'
                }`}
              >
                {role.badgeText}
              </span>
            </div>
          </div>
        </div>

        <p
          className={`mt-2.5 text-[11.5px] leading-snug ${
            isSelected ? 'text-[#D0D5DD]' : 'text-[#667085]'
          }`}
        >
          {role.description}
        </p>
      </div>

      <div
        className={`mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] font-medium ${
          isSelected ? 'border-white/15 text-[#E4E7EC]' : 'border-[#EAECF0] text-[#475467]'
        }`}
      >
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          <span>{role.assignedStaffCount} Assigned</span>
        </span>
        <span>
          {role.enabledPermissionIds.length}/{PERMISSION_CATALOG.length} Rules
        </span>
      </div>
    </button>
  );
}
