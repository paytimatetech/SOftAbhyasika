import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, SearchX, Settings, User, Users } from 'lucide-react';
import { fetchStaffStudents } from '../../services/staffApi';
import type {
  StudentRecord,
  StudentSecondaryStateId,
  StudentStatusTabId,
} from '../../types/dashboard';
import { NotificationIcon } from '../NotificationIcon';
import { PrimaryActionButton } from './ActionButtons';
import { AdvancedFilterButton } from './AdvancedFilterButton';
import { FilterChip } from './FilterChip';
import { SearchBar } from './SearchBar';
import { StudentCard } from './StudentCard';

interface StudentDirectoryViewProps {
  isOwner?: boolean;
  unreadNotifications: number;
  notificationsOpen?: boolean;
  onNotificationClick: () => void;
  onSettingsClick: () => void;
  onProfileIconClick: () => void;
  onAddStudentClick: () => void;
  onToast: (message: string) => void;
  onStudentPrimaryAction: (student: StudentRecord) => void;
  onStudentSecondaryAction: (
    student: StudentRecord,
    kind: 'profile' | 'edit' | 'pass' | 'call' | 'menu',
  ) => void;
}

/**
 * Full-screen responsive Student Directory adapting across iPhone, Android, Tablet, and Laptop.
 */
export function StudentDirectoryView({
  isOwner = false,
  unreadNotifications,
  notificationsOpen = false,
  onNotificationClick,
  onSettingsClick,
  onProfileIconClick,
  onAddStudentClick,
  onToast,
  onStudentPrimaryAction,
  onStudentSecondaryAction,
}: StudentDirectoryViewProps) {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [seatedNow, setSeatedNow] = useState(0);
  const [branchName, setBranchName] = useState(isOwner ? 'All Branches' : 'Main Branch');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>(isOwner ? 'ALL' : '');
  const [branchOptions, setBranchOptions] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<StudentStatusTabId>('all');
  const [secondaryState, setSecondaryState] = useState<StudentSecondaryStateId>('all-records');
  const [showBranchFilter, setShowBranchFilter] = useState(true);
  const [showShiftFilter, setShowShiftFilter] = useState(true);

  const loadDirectory = useCallback(async () => {
    try {
      const data = await fetchStaffStudents(
        isOwner ? selectedBranchFilter || 'ALL' : undefined,
      );
      setStudents(data.records);
      setSeatedNow(data.seatedNow);
      setBranchName(data.branch);
      if (Array.isArray(data.branchOptions)) {
        setBranchOptions(data.branchOptions);
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load student directory');
    }
  }, [isOwner, selectedBranchFilter, onToast]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const statusTabs = useMemo(
    () => [
      { id: 'all' as const, label: 'All', count: students.length },
      { id: 'active' as const, label: 'Active', count: students.filter((s) => s.status === 'Active').length },
      { id: 'enquiry' as const, label: 'Enquiry', count: students.filter((s) => s.status === 'Enquiry').length },
      { id: 'paused' as const, label: 'Paused', count: students.filter((s) => s.status === 'Paused').length },
    ],
    [students],
  );

  const activeFilterCount = 1 + (showBranchFilter ? 1 : 0) + (showShiftFilter ? 1 : 0);

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveTab('all');
    setSecondaryState('all-records');
    setShowBranchFilter(true);
    setShowShiftFilter(true);
    onToast('Directory filters reset');
  };

  const filteredStudents = useMemo(() => {
    if (secondaryState === 'search-empty' || secondaryState === 'directory-empty') {
      return [];
    }

    const q = searchQuery.trim().toLowerCase();

    return students.filter((student) => {
      if (activeTab === 'active' && student.status !== 'Active') return false;
      if (activeTab === 'enquiry' && student.status !== 'Enquiry') return false;
      if (activeTab === 'paused' && student.status !== 'Paused') return false;

      if (!q) return true;

      return (
        student.name.toLowerCase().includes(q) ||
        student.phone.toLowerCase().includes(q) ||
        (student.studentId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [students, activeTab, searchQuery, secondaryState]);

  const handleLocalPrimaryAction = (student: StudentRecord) => {
    if (student.status === 'Active' && student.fees?.tone === 'overdue') {
      setStudents((prev) =>
        prev.map((item) =>
          item.id === student.id
            ? {
                ...item,
                fees: { label: 'Outstanding Fees', badgeText: '₹0 Paid', tone: 'paid' },
                primaryActionLabel: 'View Profile',
              }
            : item,
        ),
      );
    }
    onStudentPrimaryAction(student);
  };

  return (
    <div className="flex w-full flex-col">
      {/* Top Header: Compact App Bar + Portal Heading */}
      <header className="sticky top-0 z-30 border-b border-[#EAECF0] bg-white/95 backdrop-blur-md">
        {/* Mobile top strip (hidden on md+ since SidebarNav shows AMS Staff App) */}
        <div className="flex items-center justify-between border-b border-[#F2F4F7] px-4 py-2 md:hidden">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#12B76A]" />
            <span className="text-[11px] font-semibold tracking-[-0.01em] text-[#475467]">
              AMS Staff App
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <NotificationIcon
              unreadCount={unreadNotifications}
              hasUnread={unreadNotifications > 0}
              onClick={onNotificationClick}
              isActive={notificationsOpen}
            />
              <button
                type="button"
                onClick={onSettingsClick}
                aria-label="Application settings"
                className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA]"
              >
                <Settings className="h-[19px] w-[19px]" strokeWidth={1.85} />
              </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-4 py-2.5 md:px-6 md:py-3 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#101828] text-[15px] font-bold tracking-tight text-white shadow-[0_2px_6px_rgba(16,24,40,0.16)] md:hidden">
              A
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase leading-[12px] tracking-[0.06em] text-[#2684E8]">
                AMS PORTAL
              </p>
              <h1 className="text-[18px] font-semibold leading-[22px] tracking-[-0.02em] text-[#101828] md:text-[20px]">
                Students
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <NotificationIcon
              unreadCount={unreadNotifications}
              hasUnread={unreadNotifications > 0}
              onClick={onNotificationClick}
              isActive={notificationsOpen}
            />
            <button
              type="button"
              onClick={onProfileIconClick}
              aria-label="Staff profile"
              className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] text-[#101828] transition-colors hover:bg-[#EAECF0]"
            >
              <User className="h-[19px] w-[19px]" strokeWidth={1.85} />
            </button>
            <button
              type="button"
              onClick={onSettingsClick}
              aria-label="Application settings"
              className="hidden h-10 w-10 items-center justify-center rounded-[12px] border border-[#EAECF0] bg-white text-[#101828] transition-colors hover:bg-[#F7F8FA] md:flex"
            >
              <Settings className="h-[19px] w-[19px]" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-4 pt-4 md:space-y-5 md:px-6 md:pt-6 lg:px-8">
        {/* Student Overview + Directory Heading */}
        <section
          aria-label="Student Overview"
          className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h2 className="text-[18px] font-semibold leading-[24px] tracking-[-0.02em] text-[#101828] md:text-[20px]">
              Student Directory
            </h2>
            <p className="mt-0.5 text-[12.5px] leading-[18px] text-[#667085] md:text-[13px]">
              Monitor desk allocations, dues, and shift validity across branches.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[16px] border border-[#EAECF0] bg-white p-4 shadow-[0_1px_3px_rgba(16,24,40,0.05)] lg:min-w-[400px]">
            <div className="flex items-center gap-5">
              <div>
                <p className="tabular-nums text-[22px] font-bold leading-[26px] tracking-[-0.02em] text-[#101828]">
                  {students.length}
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#667085]">Students Total</p>
              </div>

              <div className="h-8 w-px bg-[#EAECF0]" />

              <div>
                <p className="tabular-nums text-[22px] font-bold leading-[26px] tracking-[-0.02em] text-[#12B76A]">
                  {seatedNow}
                </p>
                <p className="mt-0.5 text-[11.5px] font-medium text-[#667085]">Seated Now</p>
              </div>
            </div>

            <PrimaryActionButton onClick={onAddStudentClick} className="shrink-0 px-3.5 py-2.5">
              <Plus className="h-4 w-4" strokeWidth={2.25} />
              <span>Add Student</span>
            </PrimaryActionButton>
          </div>
        </section>

        {/* Search & Status Tabs */}
        <section aria-label="Search and Status Filter" className="space-y-3 lg:flex lg:items-center lg:justify-between lg:gap-4 lg:space-y-0">
          <div className="w-full lg:max-w-[380px]">
            <SearchBar
              value={searchQuery}
              onChange={(value) => {
                setSearchQuery(value);
                if (secondaryState !== 'all-records') {
                  setSecondaryState('all-records');
                }
              }}
            />
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-0.5 md:mx-0 md:flex-wrap md:px-0 md:pb-0">
            {statusTabs.map((tab) => (
              <FilterChip
                key={tab.id}
                label={`${tab.label} (${tab.count})`}
                selected={activeTab === tab.id}
                variant="tab"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSecondaryState('all-records');
                }}
              />
            ))}
          </div>
        </section>

        {/* Advanced Filters + Secondary Chips */}
        <section
          aria-label="Advanced Filters"
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <AdvancedFilterButton
              count={activeFilterCount}
              onClick={() => onToast('Branch, Shift, and Fee filters active')}
            />

            {isOwner && branchOptions.length > 0 ? (
              <select
                aria-label="Filter students by branch"
                value={selectedBranchFilter || 'ALL'}
                onChange={(e) => setSelectedBranchFilter(e.target.value)}
                className="h-[32px] shrink-0 rounded-full border border-[#D0D5DD] bg-white px-3 text-[12px] font-semibold text-[#101828] focus:border-[#2684E8] focus:outline-none"
              >
                <option value="ALL">All Branches</option>
                {branchOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              showBranchFilter && (
                <FilterChip
                  label={branchName}
                  variant="active-filter"
                  removable
                  onRemove={() => setShowBranchFilter(false)}
                />
              )
            )}

            {showShiftFilter && (
              <FilterChip
                label="Morning Shift"
                variant="active-filter"
                removable
                onRemove={() => setShowShiftFilter(false)}
              />
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="shrink-0 px-1.5 py-1 text-[11.5px] font-semibold text-[#2684E8] hover:text-[#175CD3]"
            >
              Reset
            </button>
          </div>

          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            <FilterChip
              label={`All Records (${students.length})`}
              variant="secondary"
              selected={secondaryState === 'all-records'}
              onClick={() => setSecondaryState('all-records')}
            />
            <FilterChip
              label="Search Empty"
              variant="secondary"
              selected={secondaryState === 'search-empty'}
              onClick={() => setSecondaryState('search-empty')}
            />
            <FilterChip
              label="Directory Empty"
              variant="secondary"
              selected={secondaryState === 'directory-empty'}
              onClick={() => setSecondaryState('directory-empty')}
            />
          </div>
        </section>

        {/* Student Record Cards Grid (1-col Mobile, 2-col Tablet, 3-col Laptop/Desktop) */}
        <section aria-label="Student Records" className="pb-4">
          {filteredStudents.length > 0 ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
              {filteredStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  onPrimaryAction={handleLocalPrimaryAction}
                  onSecondaryAction={onStudentSecondaryAction}
                />
              ))}
            </div>
          ) : secondaryState === 'directory-empty' ? (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white px-5 py-10 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                <Users className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3 text-[14px] font-semibold text-[#101828]">
                No students in this branch yet
              </h3>
              <p className="mt-1 text-[12px] leading-[17px] text-[#667085]">
                Add your first student admission to start assigning desks and shifts.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <PrimaryActionButton onClick={onAddStudentClick}>
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Add Student</span>
                </PrimaryActionButton>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] px-3 py-2 text-[12px] font-semibold text-[#101828]"
                >
                  Show All (5)
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[16px] border border-[#EAECF0] bg-white px-5 py-10 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F4F7] text-[#667085]">
                <SearchX className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-3 text-[14px] font-semibold text-[#101828]">
                No matching student records
              </h3>
              <p className="mt-1 text-[12px] leading-[17px] text-[#667085]">
                Try searching by a different name, phone number, or student ID.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-[10px] bg-[#101828] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
