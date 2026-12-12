import { Lock, Save } from 'lucide-react';
import {
  PERMISSION_CATALOG,
  PERMISSION_DOMAIN_META,
} from '../../data/mockRolesPermissions';
import type { StaffRoleTemplate } from '../../types/dashboard';

interface PermissionMatrixPanelProps {
  role: StaffRoleTemplate;
  hasUnsavedChanges: boolean;
  onTogglePermission: (permId: string) => void;
  onSavePolicy: () => void;
}

const RISK_STYLES = {
  'High Risk': 'border-[#FECDCA] bg-[#FCEBEC] text-[#F04438]',
  'PIN Guarded': 'border-[#FEDF89] bg-[#FFF4DE] text-[#B54708]',
  'Owner Only': 'border-[#EAECF0] bg-[#F2F4F7] text-[#344054]',
};

/**
 * Granular capability matrix grouped by domain with risk tags and Owner PIN lock enforcement.
 */
export function PermissionMatrixPanel({
  role,
  hasUnsavedChanges,
  onTogglePermission,
  onSavePolicy,
}: PermissionMatrixPanelProps) {
  return (
    <section
      aria-label="Role Permission Matrix"
      className="rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.04)] sm:p-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-[#101828]">
              {role.name} Capabilities
            </h2>
            {role.isSystemLocked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold text-[#475467]">
                <Lock className="h-3 w-3" />
                System Locked
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11.5px] text-[#667085]">
            Assigned members:{' '}
            <span className="font-semibold text-[#101828]">
              {role.assignedStaffNames.join(', ')}
            </span>
          </p>
        </div>

        {!role.isSystemLocked && (
          <button
            type="button"
            onClick={onSavePolicy}
            className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[12px] font-semibold transition-all ${
              hasUnsavedChanges
                ? 'bg-[#101828] text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] hover:bg-[#1D2939]'
                : 'border border-[#EAECF0] bg-[#F2F4F7] text-[#475467] hover:bg-[#EAECF0]'
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            <span>{hasUnsavedChanges ? 'Save Policy Changes' : 'Policy Synced'}</span>
          </button>
        )}
      </div>

      {/* Domain Groups */}
      <div className="mt-4 space-y-5">
        {PERMISSION_DOMAIN_META.map((domain) => {
          const domainPerms = PERMISSION_CATALOG.filter((p) => p.domain === domain.id);

          return (
            <div key={domain.id} className="space-y-2.5">
              <div>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#101828]">
                  {domain.title}
                </h3>
                <p className="text-[11px] text-[#667085]">{domain.subtitle}</p>
              </div>

              <div className="divide-y divide-[#EAECF0] overflow-hidden rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA]/60">
                {domainPerms.map((perm) => {
                  const isEnabled = role.enabledPermissionIds.includes(perm.id);
                  const disabled = Boolean(role.isSystemLocked);

                  return (
                    <div
                      key={perm.id}
                      className="flex items-center justify-between gap-3 bg-white px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold text-[#101828]">
                            {perm.label}
                          </span>
                          {perm.riskTag && (
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold ${RISK_STYLES[perm.riskTag]}`}
                            >
                              {perm.riskTag}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#667085]">
                          {perm.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={isEnabled}
                        aria-label={`Toggle ${perm.label}`}
                        disabled={disabled}
                        onClick={() => onTogglePermission(perm.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                          disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
                        } ${isEnabled ? 'bg-[#12B76A]' : 'bg-[#D0D5DD]'}`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                            isEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
