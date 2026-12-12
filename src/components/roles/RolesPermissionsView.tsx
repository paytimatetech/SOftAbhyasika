import { useMemo, useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import {
  INITIAL_STAFF_ROLES,
  PERMISSION_CATALOG,
} from '../../data/mockRolesPermissions';
import type { StaffRoleTemplate } from '../../types/dashboard';
import { PermissionMatrixPanel } from './PermissionMatrixPanel';
import { RolesPermissionsHeader } from './RolesPermissionsHeader';
import { RoleTemplateCard } from './RoleTemplateCard';

interface RolesPermissionsViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff Roles & Permissions (RBAC Governance) module.
 */
export function RolesPermissionsView({
  onBack,
  onProfileClick,
  onToast,
}: RolesPermissionsViewProps) {
  const [roles, setRoles] = useState<StaffRoleTemplate[]>(INITIAL_STAFF_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('role-manager');
  const [dirtyRoleIds, setDirtyRoleIds] = useState<string[]>([]);

  // Owner PIN Confirmation Modal
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [ownerPin, setOwnerPin] = useState('4490');

  // Create Role Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRoleBadge, setNewRoleBadge] = useState('Custom Role');
  const [cloneSourceId, setCloneSourceId] = useState('role-frontdesk');

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? roles[0],
    [roles, selectedRoleId],
  );

  const summary = useMemo(() => {
    const totalAccounts = roles.reduce((sum, r) => sum + r.assignedStaffCount, 0);
    const guardedCount = PERMISSION_CATALOG.filter((p) => p.requiresPin).length;
    return {
      roleCount: roles.length,
      totalAccounts,
      guardedCount,
    };
  }, [roles]);

  const handleTogglePermission = (permId: string) => {
    if (selectedRole.isSystemLocked) return;

    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== selectedRole.id) return role;
        const exists = role.enabledPermissionIds.includes(permId);
        return {
          ...role,
          enabledPermissionIds: exists
            ? role.enabledPermissionIds.filter((id) => id !== permId)
            : [...role.enabledPermissionIds, permId],
        };
      }),
    );

    setDirtyRoleIds((prev) =>
      prev.includes(selectedRole.id) ? prev : [...prev, selectedRole.id],
    );
  };

  const handleConfirmPinAndSave = () => {
    if (ownerPin.trim().length < 4) {
      onToast('Enter 4-digit Owner PIN to authorize RBAC update');
      return;
    }
    setDirtyRoleIds((prev) => prev.filter((id) => id !== selectedRole.id));
    setPinModalOpen(false);
    onToast(`RBAC policy saved & signed for ${selectedRole.name}`);
  };

  const handleCreateCustomRole = () => {
    if (!newRoleName.trim()) {
      onToast('Enter a role name');
      return;
    }

    const baseRole = roles.find((r) => r.id === cloneSourceId) ?? roles[3];
    const created: StaffRoleTemplate = {
      id: `role-${Date.now()}`,
      name: newRoleName.trim(),
      description:
        newRoleDesc.trim() || `Custom operational access cloned from ${baseRole.name}`,
      badgeText: newRoleBadge.trim() || 'Custom Role',
      assignedStaffCount: 0,
      assignedStaffNames: ['Unassigned'],
      enabledPermissionIds: [...baseRole.enabledPermissionIds],
    };

    setRoles((prev) => [...prev, created]);
    setSelectedRoleId(created.id);
    setNewRoleName('');
    setNewRoleDesc('');
    setCreateModalOpen(false);
    onToast(`Created role "${created.name}"`);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <RolesPermissionsHeader
        onBack={onBack}
        onCreateRole={() => setCreateModalOpen(true)}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* KPI Row */}
        <section
          aria-label="RBAC Summary Statistics"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              DEFINED ROLES
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">
              {summary.roleCount} Roles
            </p>
            <p className="mt-1 text-[11px] text-[#667085]">Owner, Manager, Cashier, Desk</p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              ACTIVE ACCOUNTS
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">
              {summary.totalAccounts} Staff
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#027A48]">Zero Orphaned Logins</p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              PROTECTED ACTIONS
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">
              {summary.guardedCount} Guarded
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#B54708]">
              Refunds, Exports, Archive
            </p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              AUDIT POLICY
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">100% Logged</p>
            <p className="mt-1 text-[11px] font-medium text-[#2684E8]">
              Immutable Shift Trail
            </p>
          </article>
        </section>

        {/* Responsive 12-Col Layout: Role Templates on Left, Permission Matrix on Right */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <section aria-label="Role Profiles" className="space-y-3 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                SELECT ROLE PROFILE
              </h2>
              <span className="text-[11px] font-medium text-[#667085]">Tap to configure</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {roles.map((role) => (
                <RoleTemplateCard
                  key={role.id}
                  role={role}
                  isSelected={role.id === selectedRole.id}
                  onSelect={setSelectedRoleId}
                />
              ))}
            </div>
          </section>

          <div className="lg:col-span-8">
            <PermissionMatrixPanel
              role={selectedRole}
              hasUnsavedChanges={dirtyRoleIds.includes(selectedRole.id)}
              onTogglePermission={handleTogglePermission}
              onSavePolicy={() => setPinModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {/* Owner PIN Authorization Modal */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPinModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF4DE] text-[#B54708]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#101828]">
                    Authorize Role Update
                  </h3>
                  <p className="text-[11px] text-[#667085]">{selectedRole.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <label className="text-[11px] font-semibold text-[#344054]">
                Owner Security PIN (Demo: 4490)
              </label>
              <input
                type="password"
                maxLength={6}
                value={ownerPin}
                onChange={(e) => setOwnerPin(e.target.value)}
                className="mt-1.5 h-[42px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-center text-[16px] font-bold tracking-[0.25em] text-[#101828] focus:border-[#2684E8] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPinAndSave}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Sign &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Role Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  NEW RBAC PROFILE
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Create Custom Staff Role
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Role Name *</label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. Night Shift Auditor"
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Badge Label</label>
                  <input
                    type="text"
                    value={newRoleBadge}
                    onChange={(e) => setNewRoleBadge(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Clone Permissions
                  </label>
                  <select
                    value={cloneSourceId}
                    onChange={(e) => setCloneSourceId(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Description</label>
                <textarea
                  rows={2}
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  placeholder="Scope of desk duties & allowed POS actions..."
                  className="mt-1 w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-[12px] text-[#101828]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateCustomRole}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Create Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
