import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  Inbox,
  IndianRupee,
  Lock,
  User,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  ACCESS_SECURITY_ROWS,
  BRANCH_IDENTITY_ROWS,
  DATA_AUDIT_ROWS,
  OWNER_BRANCH_OPTIONS,
  PREFERENCES_ROWS,
  STUDY_HALL_OPERATIONS_ROWS,
} from '../../data/mockOwnerSettings';
import {
  fetchOwnerBranches,
  fetchOwnerOperationsConfig,
  fetchOwnerProfileData,
} from '../../services/ownerApi';
import type {
  BranchDirectoryRecord,
  NavTabId,
  OwnerSettingsRowData,
  PlansConfigTabId,
} from '../../types/dashboard';
import {
  ApplicationVersionInfo,
  LogoutButton,
  OperationalGuardrailsCard,
} from './GuardrailsAndFooter';
import { OwnerApplicationHeader } from './OwnerHeader';
import { OwnerProfileCard } from './OwnerProfileCard';
import { SecurityBadge, SettingsRow, SettingsSectionHeader } from './SettingsParts';

interface OwnerSettingsViewProps {
  onNavigateModule: (tab: NavTabId) => void;
  onOpenPlansConfig?: (tab: PlansConfigTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Settings & Administration Panel (Screen 08).
 */
export function OwnerSettingsView({
  onNavigateModule,
  onOpenPlansConfig,
  onToast,
}: OwnerSettingsViewProps) {
  const [selectedBranch, setSelectedBranch] = useState(OWNER_BRANCH_OPTIONS[0]);
  const [branchOptions, setBranchOptions] = useState<string[]>(OWNER_BRANCH_OPTIONS);
  const [branches, setBranches] = useState<BranchDirectoryRecord[]>([]);
  const [adminName, setAdminName] = useState('Administrator');
  const [activeRow, setActiveRow] = useState<OwnerSettingsRowData | null>(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchOwnerBranches().catch(() => [] as BranchDirectoryRecord[]),
      fetchOwnerProfileData().catch(() => null),
      fetchOwnerOperationsConfig().catch(() => null),
    ]).then(([brList, profileData]) => {
      if (!active) return;
      if (brList.length > 0) {
        setBranches(brList);
        const names = brList.map((b) => `${b.name} (${b.code})`);
        setBranchOptions(names);
        setSelectedBranch(names[0]);
      }
      if (profileData?.profile?.name) {
        setAdminName(profileData.profile.name);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const currentBranch =
    branches.find((b) => `${b.name} (${b.code})` === selectedBranch) ?? branches[0] ?? null;

  return (
    <div className="flex w-full flex-col">
      {/* 2. Owner Application Header */}
      <OwnerApplicationHeader
        selectedBranch={selectedBranch}
        branchOptions={branchOptions}
        onBranchChange={(branch) => {
          setSelectedBranch(branch);
          onToast(`Switched Owner Administration to ${branch}`);
        }}
        onProfileClick={() => onNavigateModule('owner-profile')}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        {/* Top Grid: Owner Profile Card + Quick Staff Modules Switcher */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7">
            <OwnerProfileCard
              branchName={currentBranch?.name ?? 'Abhyasika Study'}
              branchCode={currentBranch?.code ?? 'AMS-HQ'}
              adminName={adminName}
              statusLabel={currentBranch?.status === 'active' ? 'HQ ACTIVE' : 'ONLINE'}
            />
          </div>

          <section
            aria-label="Quick Operational Modules"
            className="flex flex-col justify-between rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                CONNECTED PORTAL MODULES
              </span>
              <span className="text-[11px] font-medium text-[#2684E8]">Quick Jump</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onNavigateModule('owner-dashboard')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Building2 className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Owner Home</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('owner-profile')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <User className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Owner Profile</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('owner-fees')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Wallet className="h-4 w-4 text-[#2684E8]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Cashflow Ledger</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('reports')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <BarChart3 className="h-4 w-4 text-[#101828]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Reports</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('owner-attendance')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <UserCheck className="h-4 w-4 text-[#12B76A]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Attendance Log</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('staff-management')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Users className="h-4 w-4 text-[#2684E8]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Staff &amp; Shifts</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('reminders')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Bell className="h-4 w-4 text-[#F04438]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Reminders</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('fees')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <IndianRupee className="h-4 w-4 text-[#12B76A]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Fees &amp; Dues</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('requests')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Inbox className="h-4 w-4 text-[#2684E8]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Requests</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateModule('facilities')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-2.5 text-center transition-colors hover:border-[#2684E8] hover:bg-[#EFF8FF]"
              >
                <Wrench className="h-4 w-4 text-[#F79009]" strokeWidth={1.9} />
                <span className="text-[11px] font-semibold text-[#101828]">Facilities</span>
              </button>
            </div>
          </section>
        </div>

        {/* Settings Categories Grid (1-col Mobile, 2-col Laptop) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Branch Identity + Study Hall Operations */}
          <div className="space-y-5 lg:col-span-6">
            {/* 4. Branch Identity Section */}
            <section aria-label="Branch Identity">
              <SettingsSectionHeader title="BRANCH IDENTITY" />
              <div className="overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                {BRANCH_IDENTITY_ROWS.map((row, idx) => (
                  <SettingsRow
                    key={row.id}
                    row={row}
                    onClick={() => onNavigateModule('branches')}
                    isLast={idx === BRANCH_IDENTITY_ROWS.length - 1}
                  />
                ))}
              </div>
            </section>

            {/* 5. Study Hall Operations Section */}
            <section aria-label="Study Hall Operations">
              <SettingsSectionHeader title="STUDY HALL OPERATIONS" rightContent="5 Core Modules" />
              <div className="overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                {STUDY_HALL_OPERATIONS_ROWS.map((row, idx) => (
                  <SettingsRow
                    key={row.id}
                    row={row}
                    onClick={(clicked) => {
                      if (clicked.id === 'seat-room-config') {
                        onNavigateModule('seats');
                        return;
                      }
                      if (clicked.id === 'membership-plans') {
                        if (onOpenPlansConfig) onOpenPlansConfig('plans');
                        else onNavigateModule('plans-config');
                        return;
                      }
                      if (clicked.id === 'fee-configuration') {
                        if (onOpenPlansConfig) onOpenPlansConfig('fees');
                        else onNavigateModule('plans-config');
                        return;
                      }
                      if (clicked.id === 'shifts-slots') {
                        if (onOpenPlansConfig) onOpenPlansConfig('shifts');
                        else onNavigateModule('plans-config');
                        return;
                      }
                      setActiveRow(clicked);
                    }}
                    isLast={idx === STUDY_HALL_OPERATIONS_ROWS.length - 1}
                  />
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Access & Security + Preferences + Data & Audit + Guardrails */}
          <div className="space-y-5 lg:col-span-6">
            {/* 6. Access & Security Section */}
            <section aria-label="Access and Security">
              <SettingsSectionHeader title="ACCESS & SECURITY" />
              <div className="overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                {ACCESS_SECURITY_ROWS.map((row, idx) => (
                  <SettingsRow
                    key={row.id}
                    row={row}
                    onClick={(clicked) => {
                      if (clicked.title === 'Staff Roles & Permissions') {
                        onNavigateModule('roles-permissions');
                        return;
                      }
                      setActiveRow(clicked);
                    }}
                    isLast={idx === ACCESS_SECURITY_ROWS.length - 1}
                  />
                ))}
              </div>
            </section>

            {/* 7. Preferences Section */}
            <section aria-label="Preferences">
              <SettingsSectionHeader title="PREFERENCES" />
              <div className="overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                {PREFERENCES_ROWS.map((row, idx) => (
                  <SettingsRow
                    key={row.id}
                    row={row}
                    onClick={setActiveRow}
                    isLast={idx === PREFERENCES_ROWS.length - 1}
                  />
                ))}
              </div>
            </section>

            {/* 8. Data & Audit Section */}
            <section aria-label="Data and Audit">
              <SettingsSectionHeader title="DATA & AUDIT" rightContent={<SecurityBadge />} />
              <div className="overflow-hidden rounded-[14px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
                {DATA_AUDIT_ROWS.map((row, idx) => (
                  <SettingsRow
                    key={row.id}
                    row={row}
                    onClick={setActiveRow}
                    isLast={idx === DATA_AUDIT_ROWS.length - 1}
                  />
                ))}
              </div>
            </section>

            {/* 9. Operational Guardrails Card */}
            <OperationalGuardrailsCard />
          </div>
        </div>

        {/* 10. Owner Logout & Version Info */}
        <div className="mx-auto w-full max-w-[520px] space-y-3 pt-1">
          <LogoutButton onClick={() => setLogoutConfirmOpen(true)} />
          <ApplicationVersionInfo />
        </div>
      </main>

      {/* Setting Inspector Modal */}
      {activeRow && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setActiveRow(null)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">{activeRow.title}</h3>
                <p className="text-[12px] text-[#667085]">{activeRow.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRow(null)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-[12px]">
              {activeRow.previewDetails.map((detail) => (
                <div key={detail.label} className="flex items-center justify-between gap-2">
                  <span className="text-[#667085]">{detail.label}</span>
                  <span className="text-right font-semibold text-[#101828]">{detail.value}</span>
                </div>
              ))}
            </div>

            {activeRow.highImpact && (
              <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#FCE1AE] bg-[#FFF4DE] px-3 py-2 text-[11.5px] font-medium text-[#B54708]">
                <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                <span>High-impact edit requires Owner PIN verification.</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                const title = activeRow.title;
                setActiveRow(null);
                onToast(`Opened ${title} configuration`);
              }}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
            >
              {activeRow.highImpact ? 'Verify PIN & Manage' : 'Save & Close'}
            </button>
          </div>
        </div>
      )}

      {/* Owner Logout Confirmation Modal */}
      {logoutConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[400px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">Log Out of Owner Portal?</h3>
            <p className="mt-1 text-[12.5px] text-[#667085]">
              Terminal AMS-POS-PN01-MASTER will return to staff lock screen.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#101828]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutConfirmOpen(false);
                  onToast('Owner session locked safely');
                  onNavigateModule('auth');
                }}
                className="flex-1 rounded-[10px] bg-[#F04438] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#D92D20]"
              >
                Confirm Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
