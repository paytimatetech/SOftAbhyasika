import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Loader2, Search, X } from 'lucide-react';
import { STAFF_ROLE_FILTERS } from '../../data/mockStaffManagement';
import {
  createOwnerStaffMember,
  deleteOwnerStaffMember,
  fetchOwnerStaffRoster,
  updateOwnerStaffMember,
} from '../../services/ownerApi';
import type {
  ShiftScheduleCardItem,
  StaffDutyStatus,
  StaffRoleCategory,
  StaffRosterMember,
} from '../../types/dashboard';
import { StaffManagementHeader } from './StaffManagementHeader';
import { StaffRosterCard } from './StaffRosterCard';

interface StaffManagementViewProps {
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Staff & Shift Management dashboard for the AMS Owner Portal.
 */
export function StaffManagementView({
  onBack,
  onProfileClick,
  onToast,
}: StaffManagementViewProps) {
  const [roster, setRoster] = useState<StaffRosterMember[]>([]);
  const [shifts, setShifts] = useState<ShiftScheduleCardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedShiftFilter, setSelectedShiftFilter] = useState<
    'all' | 'shift-1' | 'shift-2' | 'shift-3'
  >('all');
  const [activeRoleFilter, setActiveRoleFilter] = useState<StaffRoleCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [shiftModalTarget, setShiftModalTarget] = useState<StaffRosterMember | null>(null);
  const [draftShiftId, setDraftShiftId] = useState<'shift-1' | 'shift-2' | 'shift-3'>('shift-1');
  const [draftStatus, setDraftStatus] = useState<StaffDutyStatus>('On Duty');
  const [draftTerminal, setDraftTerminal] = useState('');

  const [permModalTarget, setPermModalTarget] = useState<StaffRosterMember | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Edit Staff Modal State
  const [editTarget, setEditTarget] = useState<StaffRosterMember | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRoleTitle, setEditRoleTitle] = useState('');
  const [editRoleCat, setEditRoleCat] = useState<Exclude<StaffRoleCategory, 'all'>>('front-desk');
  const [editSalary, setEditSalary] = useState('18000');
  const [editBranch, setEditBranch] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<StaffRosterMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Add New Staff Draft
  const [branchOptions, setBranchOptions] = useState<{ id: string; name: string; code: string }[]>([]);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRoleTitle, setNewRoleTitle] = useState('Front Desk Assistant');
  const [newRoleCat, setNewRoleCat] = useState<Exclude<StaffRoleCategory, 'all'>>('front-desk');
  const [newBranch, setNewBranch] = useState('');
  const [newShiftId, setNewShiftId] = useState<'shift-1' | 'shift-2' | 'shift-3'>('shift-1');
  const [newSalary, setNewSalary] = useState('18000');
  const [addError, setAddError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const data = await fetchOwnerStaffRoster();
        setRoster(data.roster);
        setShifts(data.shifts);
        if (data.branches.length > 0) {
          setBranchOptions(data.branches);
          setNewBranch(data.branches[0].name);
        }
      } catch (err) {
        onToast(
          err instanceof Error ? err.message : 'Unable to load staff roster from server',
        );
      } finally {
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kpis = useMemo(() => {
    const onDutyCount = roster.filter((r) => r.status === 'On Duty').length;
    const totalPayroll = roster.reduce((acc, r) => acc + r.monthlySalary, 0);
    return {
      totalStaff: roster.length,
      onDutyCount,
      totalPayroll,
    };
  }, [roster]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return roster.filter((member) => {
      if (selectedShiftFilter !== 'all' && member.shiftId !== selectedShiftFilter) {
        return false;
      }
      if (activeRoleFilter !== 'all' && member.roleCategory !== activeRoleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        member.name.toLowerCase().includes(q) ||
        member.empCode.toLowerCase().includes(q) ||
        member.roleTitle.toLowerCase().includes(q) ||
        member.terminal.toLowerCase().includes(q)
      );
    });
  }, [roster, selectedShiftFilter, activeRoleFilter, searchQuery]);

  const openShiftModal = (member: StaffRosterMember) => {
    setShiftModalTarget(member);
    setDraftShiftId(member.shiftId);
    setDraftStatus(member.status);
    setDraftTerminal(member.terminal);
  };

  const saveShiftReassignment = async () => {
    if (!shiftModalTarget) return;
    try {
      const updated = await updateOwnerStaffMember(shiftModalTarget.id, {
        shiftId: draftShiftId,
        status: draftStatus,
        terminal: draftTerminal.trim() || shiftModalTarget.terminal,
      });
      setRoster((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m)),
      );
      onToast(`Saved shift for ${updated.name} (${updated.shiftLabel})`);
      setShiftModalTarget(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update shift');
    }
  };

  const togglePermission = (
    key: keyof StaffRosterMember['permissions'],
  ) => {
    if (!permModalTarget) return;
    const updatedTarget: StaffRosterMember = {
      ...permModalTarget,
      permissions: {
        ...permModalTarget.permissions,
        [key]: !permModalTarget.permissions[key],
      },
    };
    setPermModalTarget(updatedTarget);
    setRoster((prev) =>
      prev.map((m) => (m.id === updatedTarget.id ? updatedTarget : m)),
    );
    void updateOwnerStaffMember(updatedTarget.id, {
      permissions: updatedTarget.permissions,
    }).catch((err) =>
      onToast(err instanceof Error ? err.message : 'Permission save failed'),
    );
  };

  const handleCreateStaff = async () => {
    if (isCreating) return;
    setAddError(null);
    const trimmedName = newName.trim();
    const trimmedEmail = newEmail.trim().toLowerCase();
    const digitsOnly = newPhone.replace(/\D/g, '');
    const parsedSalary = Number(newSalary.replace(/[^0-9]/g, '')) || 18000;
    if (!trimmedName || trimmedName.length < 2) {
      setAddError('Enter staff full name (minimum 2 characters).');
      return;
    }
    if (digitsOnly.length < 10) {
      setAddError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAddError('Enter a valid login email address for the staff member.');
      return;
    }
    if (newPassword.trim() && newPassword.trim().length < 8) {
      setAddError('Temporary password must be at least 8 characters.');
      return;
    }

    setIsCreating(true);
    try {
      const { staff: created, supabaseProvisioned, provisionMode, provisionError } =
        await createOwnerStaffMember({
          fullName: trimmedName,
          phone: newPhone.trim(),
          email: trimmedEmail,
          tempPassword: newPassword.trim() || undefined,
          roleTitle: newRoleTitle.trim() || 'Desk Staff',
          roleCategory: newRoleCat,
          branchName: newBranch,
          shiftId: newShiftId,
          monthlySalary: parsedSalary,
        });

      setRoster((prev) => [created, ...prev]);
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewPassword('');
      setAddError(null);
      setAddModalOpen(false);
      if (supabaseProvisioned && provisionMode === 'signup_email') {
        onToast(
          `Staff ${created.name} (${created.empCode}) added! Confirm inbox link for ${trimmedEmail}, then sign in.`,
        );
      } else if (supabaseProvisioned) {
        onToast(
          `Staff ${created.name} (${created.empCode}) added! Login is active — ${trimmedEmail} can sign in immediately.`,
        );
      } else {
        onToast(
          `Staff ${created.name} (${created.empCode}) saved! Login pending: ${provisionError ?? 'Ask staff to register once with ' + trimmedEmail}`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add staff member';
      setAddError(msg);
      onToast(msg);
    } finally {
      setIsCreating(false);
    }
  };

  const openEditStaffModal = (member: StaffRosterMember) => {
    setEditTarget(member);
    setEditName(member.name);
    setEditPhone(member.phone);
    setEditEmail(member.email ?? '');
    setEditRoleTitle(member.roleTitle);
    setEditRoleCat(member.roleCategory);
    setEditSalary(String(member.monthlySalary));
    setEditBranch(member.branch);
  };

  const handleSaveEditStaff = async () => {
    if (!editTarget || isSavingEdit) return;
    if (!editName.trim() || editPhone.replace(/\D/g, '').length < 10) {
      onToast('Enter a valid name and 10-digit phone number');
      return;
    }
    setIsSavingEdit(true);
    try {
      const updated = await updateOwnerStaffMember(editTarget.id, {
        fullName: editName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim(),
        roleTitle: editRoleTitle.trim() || editTarget.roleTitle,
        roleCategory: editRoleCat,
        monthlySalary: Number(editSalary.replace(/[^0-9]/g, '')) || editTarget.monthlySalary,
        branchName: editBranch,
      });
      setRoster((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      onToast(`Updated ${updated.name} (${updated.empCode})`);
      setEditTarget(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update staff member');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDeleteStaff = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteOwnerStaffMember(deleteTarget.id);
      setRoster((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      onToast(`Deleted ${deleteTarget.name} (${deleteTarget.empCode})`);
      setDeleteTarget(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to delete staff member');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-24 md:pb-10">
      <StaffManagementHeader
        onBack={onBack}
        onAddStaff={() => {
          setAddError(null);
          setAddModalOpen(true);
        }}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        {/* KPI Summary Grid */}
        <section
          aria-label="Staff Summary Statistics"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              TOTAL STAFF
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">{kpis.totalStaff}</p>
            <p className="mt-1 text-[11px] text-[#667085]">3 Branches • Active Roster</p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
                ON DUTY NOW
              </p>
              <span className="h-2 w-2 rounded-full bg-[#12B76A]" />
            </div>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">{kpis.onDutyCount}</p>
            <p className="mt-1 text-[11px] font-medium text-[#027A48]">Shift 1 &amp; Ops</p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              AVG PUNCTUALITY
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">97.4%</p>
            <p className="mt-1 text-[11px] font-medium text-[#2684E8]">Biometric verified</p>
          </article>

          <article className="rounded-[14px] border border-[#EAECF0] bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-4">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#667085]">
              MONTHLY PAYROLL
            </p>
            <p className="mt-1.5 text-[21px] font-bold text-[#101828]">
              ₹{kpis.totalPayroll.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#B54708]">Due 01 Nov 2026</p>
          </article>
        </section>

        {/* Weekly / Daily Shift Coverage Cards */}
        <section aria-label="Shift Coverage Slots" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
              DAILY SHIFT SCHEDULE COVERAGE
            </h2>
            {selectedShiftFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedShiftFilter('all')}
                className="text-[11px] font-semibold text-[#2684E8] hover:underline"
              >
                Show All Shifts
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-[14px] border border-[#EAECF0] bg-white p-6 text-[12.5px] text-[#667085]">
              <Loader2 className="h-4 w-4 animate-spin text-[#2684E8]" />
              <span>Loading shifts &amp; staff roster...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {shifts.map((shift) => {
              const isSelected = selectedShiftFilter === shift.id;
              const dynamicAssigned = roster.filter((r) => r.shiftId === shift.id).length;

              return (
                <button
                  key={shift.id}
                  type="button"
                  onClick={() =>
                    setSelectedShiftFilter((cur) => (cur === shift.id ? 'all' : shift.id))
                  }
                  className={`flex flex-col justify-between rounded-[14px] border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#101828] bg-[#101828] text-white shadow-[0_4px_12px_rgba(16,24,40,0.14)]'
                      : 'border-[#EAECF0] bg-white text-[#101828] hover:border-[#2684E8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-semibold">{shift.title}</p>
                      <p
                        className={`mt-0.5 inline-flex items-center gap-1 text-[11px] ${
                          isSelected ? 'text-[#D0D5DD]' : 'text-[#667085]'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        <span>{shift.timing}</span>
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                        shift.statusLabel === 'Live'
                          ? 'bg-[#EAF5EF] text-[#12B76A]'
                          : shift.statusLabel === 'Scheduled'
                            ? 'bg-[#EFF8FF] text-[#175CD3]'
                            : 'bg-[#F2F4F7] text-[#475467]'
                      }`}
                    >
                      {shift.statusLabel}
                    </span>
                  </div>

                  <div
                    className={`mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] ${
                      isSelected
                        ? 'border-white/15 text-[#E4E7EC]'
                        : 'border-[#EAECF0] text-[#475467]'
                    }`}
                  >
                    <span className="font-semibold">{dynamicAssigned} Staff Assigned</span>
                    <span>{shift.leadName}</span>
                  </div>
                </button>
              );
            })}
            </div>
          )}
        </section>

        {/* Search & Role Filters */}
        <section aria-label="Search and Filter Staff" className="space-y-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
              strokeWidth={1.85}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff name, ID, role or terminal..."
              className="h-[42px] w-full rounded-[12px] border border-[#EAECF0] bg-white pl-9 pr-9 text-[12.5px] text-[#101828] placeholder:text-[#98A2B3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] focus:border-[#2684E8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {STAFF_ROLE_FILTERS.map((role) => {
              const isSelected = activeRoleFilter === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActiveRoleFilter(role.id)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#101828] bg-[#101828] text-white'
                      : 'border-[#EAECF0] bg-white text-[#475467] hover:bg-[#F2F4F7]'
                  }`}
                >
                  {role.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Staff Roster Cards */}
        <section
          aria-label="Staff Roster Cards"
          className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredRoster.map((member) => (
            <StaffRosterCard
              key={member.id}
              member={member}
              onAssignShift={openShiftModal}
              onManagePermissions={setPermModalTarget}
              onEditStaff={openEditStaffModal}
              onDeleteStaff={setDeleteTarget}
            />
          ))}
        </section>
      </main>

      {/* Assign Shift Modal */}
      {shiftModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setShiftModalTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  SHIFT ROSTER ASSIGNMENT
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {shiftModalTarget.name} ({shiftModalTarget.empCode})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShiftModalTarget(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Select Shift Slot
                </label>
                <div className="mt-1.5 space-y-1.5">
                  {shifts.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setDraftShiftId(sh.id)}
                      className={`flex w-full items-center justify-between rounded-[10px] border px-3 py-2 text-[12px] font-semibold ${
                        draftShiftId === sh.id
                          ? 'border-[#101828] bg-[#101828] text-white'
                          : 'border-[#EAECF0] bg-[#F7F8FA] text-[#344054]'
                      }`}
                    >
                      <span>{sh.title}</span>
                      <span className="text-[10.5px] opacity-80">{sh.timing}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Duty Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as StaffDutyStatus)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] font-medium text-[#101828]"
                  >
                    <option value="On Duty">On Duty</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Break">Break</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Desk / Terminal
                  </label>
                  <input
                    type="text"
                    value={draftTerminal}
                    onChange={(e) => setDraftTerminal(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShiftModalTarget(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveShiftReassignment}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Shift
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permissions & Payroll Modal */}
      {permModalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPermModalTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  ACCESS CONTROL &amp; PAYROLL
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {permModalTarget.name} • {permModalTarget.roleTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPermModalTarget(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {(
                [
                  { key: 'collectFees', label: 'Collect Fees & Issue POS Receipts' },
                  { key: 'seatAllocation', label: 'Assign & Transfer Study Seats' },
                  { key: 'manualAttendance', label: 'Manual Attendance / Gate Override' },
                  { key: 'exportReports', label: 'Export Daily Financial Reports' },
                ] as const
              ).map((perm) => {
                const enabled = permModalTarget.permissions[perm.key];
                return (
                  <button
                    key={perm.key}
                    type="button"
                    onClick={() => togglePermission(perm.key)}
                    className="flex w-full items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2.5 text-left"
                  >
                    <span className="text-[12px] font-medium text-[#101828]">
                      {perm.label}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-[6px] border ${
                        enabled
                          ? 'border-[#12B76A] bg-[#12B76A] text-white'
                          : 'border-[#D0D5DD] bg-white'
                      }`}
                    >
                      {enabled && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}

              <div className="flex items-center justify-between rounded-[11px] border border-[#EAECF0] bg-white px-3 py-2.5 text-[12px]">
                <span className="text-[#667085]">Monthly Base Salary</span>
                <span className="font-bold text-[#101828]">
                  ₹{permModalTarget.monthlySalary.toLocaleString('en-IN')} / mo
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onToast(`Permissions updated for ${permModalTarget.name}`);
                setPermModalTarget(null);
              }}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  ONBOARD LIBRARY STAFF
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Add New Staff Member
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {addError && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-[#FDA29B] bg-[#FEF3F2] px-3 py-2 text-[12px] font-medium text-[#B42318]"
                >
                  {addError}
                </div>
              )}
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Full Name *</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Sanket Jadhav"
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Phone</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 98200 ..."
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Salary (₹/mo)
                  </label>
                  <input
                    type="text"
                    value={newSalary}
                    onChange={(e) => setNewSalary(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Role Title</label>
                  <input
                    type="text"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Category</label>
                  <select
                    value={newRoleCat}
                    onChange={(e) =>
                      setNewRoleCat(e.target.value as Exclude<StaffRoleCategory, 'all'>)
                    }
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="front-desk">Front Desk</option>
                    <option value="cashier">Cashier</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Login Email *</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="staff@email.com"
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Temp Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 chars"
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Branch</label>
                  <select
                    value={newBranch}
                    onChange={(e) => setNewBranch(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    {branchOptions.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name} ({b.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Shift</label>
                  <select
                    value={newShiftId}
                    onChange={(e) =>
                      setNewShiftId(e.target.value as 'shift-1' | 'shift-2' | 'shift-3')
                    }
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="shift-1">Shift 1 • Morning</option>
                    <option value="shift-2">Shift 2 • Evening</option>
                    <option value="shift-3">Shift 3 • Night</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isCreating}
                onClick={() => void handleCreateStaff()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-60"
              >
                {isCreating ? 'Adding Staff…' : 'Onboard Staff'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[460px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  EDIT STAFF • {editTarget.empCode}
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  Update Staff Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Full Name *</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Phone *</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Salary (₹/mo)</label>
                  <input
                    type="text"
                    value={editSalary}
                    onChange={(e) => setEditSalary(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="staff@email.com"
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Role Title</label>
                  <input
                    type="text"
                    value={editRoleTitle}
                    onChange={(e) => setEditRoleTitle(e.target.value)}
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">Category</label>
                  <select
                    value={editRoleCat}
                    onChange={(e) =>
                      setEditRoleCat(e.target.value as Exclude<StaffRoleCategory, 'all'>)
                    }
                    className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                  >
                    <option value="front-desk">Front Desk</option>
                    <option value="cashier">Cashier</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Branch</label>
                <select
                  value={editBranch}
                  onChange={(e) => setEditBranch(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12px] text-[#101828]"
                >
                  {branchOptions.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSavingEdit}
                onClick={() => void handleSaveEditStaff()}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white hover:bg-[#1D2939] disabled:opacity-60"
              >
                {isSavingEdit ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Staff Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-5 shadow-xl sm:max-w-[400px] sm:rounded-[20px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Delete {deleteTarget.name}?
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#667085]">
              This will permanently remove <strong>{deleteTarget.empCode}</strong> and
              revoke their staff desk access from {deleteTarget.branch}.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDeleteStaff()}
                className="flex-1 rounded-[10px] bg-[#F04438] py-2.5 text-[12px] font-semibold text-white hover:bg-[#D92D20] disabled:opacity-60"
              >
                {isDeleting ? 'Deleting…' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
