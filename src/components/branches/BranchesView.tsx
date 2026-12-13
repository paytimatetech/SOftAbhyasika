import { useState } from 'react';
import { X } from 'lucide-react';
import { INITIAL_BRANCH_DIRECTORY } from '../../data/mockBranches';
import type {
  BranchDirectoryRecord,
  BranchOperationalStatus,
} from '../../types/dashboard';
import { BranchDirectoryCard, NetworkKpiGrid } from './BranchComponents';
import { BranchesHeader } from './BranchesHeader';

interface BranchesViewProps {
  activeBranchName: string;
  onSelectActiveBranch: (branchName: string) => void;
  onBack: () => void;
  onProfileClick: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Multi-Branch Management & Location CRUD Console.
 */
export function BranchesView({
  activeBranchName,
  onSelectActiveBranch,
  onBack,
  onProfileClick,
  onToast,
}: BranchesViewProps) {
  const [branches, setBranches] = useState<BranchDirectoryRecord[]>(
    INITIAL_BRANCH_DIRECTORY,
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] =
    useState<BranchDirectoryRecord | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('+91 20 2500 4100');
  const [managerName, setManagerName] = useState('');
  const [openingHours, setOpeningHours] = useState('06:00 AM – 11:00 PM');
  const [totalSeats, setTotalSeats] = useState('120');
  const [lockerCount, setLockerCount] = useState('20');
  const [status, setStatus] = useState<BranchOperationalStatus>('active');

  const openAddBranch = () => {
    setEditingBranch(null);
    setName('');
    setAddress('');
    setPhone('+91 20 2500 4100');
    setManagerName('');
    setOpeningHours('06:00 AM – 11:00 PM');
    setTotalSeats('120');
    setLockerCount('20');
    setStatus('expanding');
    setModalOpen(true);
  };

  const openEditBranch = (branch: BranchDirectoryRecord) => {
    setEditingBranch(branch);
    setName(branch.name);
    setAddress(branch.address);
    setPhone(branch.phone);
    setManagerName(branch.managerName);
    setOpeningHours(branch.openingHours);
    setTotalSeats(String(branch.totalSeats));
    setLockerCount(String(branch.lockerCount));
    setStatus(branch.status);
    setModalOpen(true);
  };

  const handleSaveBranch = () => {
    const cleanName = name.trim();
    const cleanAddr = address.trim();
    if (!cleanName || !cleanAddr) {
      onToast('Enter branch name and full street address');
      return;
    }

    const seatsNum = Number(totalSeats) || 100;
    const lockersNum = Number(lockerCount) || 16;

    if (editingBranch) {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === editingBranch.id
            ? {
                ...b,
                name: cleanName,
                address: cleanAddr,
                phone: phone.trim() || b.phone,
                managerName: managerName.trim() || b.managerName,
                openingHours: openingHours.trim() || b.openingHours,
                totalSeats: seatsNum,
                lockerCount: lockersNum,
                status,
              }
            : b,
        ),
      );
      onToast(`Updated details for ${cleanName}`);
    } else {
      const nextCode = `BR-0${branches.length + 1}`;
      const created: BranchDirectoryRecord = {
        id: `br-${Date.now()}`,
        code: nextCode,
        name: cleanName,
        address: cleanAddr,
        phone: phone.trim() || '+91 20 2500 4100',
        supportEmail: `${nextCode.toLowerCase()}@abhyasikastudy.in`,
        managerName: managerName.trim() || 'Branch Coordinator',
        openingHours: openingHours.trim() || '06:00 AM – 11:00 PM',
        totalSeats: seatsNum,
        occupiedSeats: 0,
        lockerCount: lockersNum,
        monthlyCollectionInr: 0,
        status,
      };
      setBranches((prev) => [...prev, created]);
      onToast(`Launched new study center ${cleanName} (${nextCode})`);
    }

    setModalOpen(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA]">
      <BranchesHeader
        onBack={onBack}
        onAddBranch={openAddBranch}
        onProfileClick={onProfileClick}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        <NetworkKpiGrid branches={branches} />

        <section
          aria-label="Study Center Directory"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {branches.map((branch) => (
            <BranchDirectoryCard
              key={branch.id}
              branch={branch}
              isCurrentWorkspace={
                branch.name.toLowerCase().includes(activeBranchName.toLowerCase()) ||
                activeBranchName.toLowerCase().includes('main') && Boolean(branch.isPrimaryHq)
              }
              onEdit={openEditBranch}
              onSwitchWorkspace={(chosen) => {
                onSelectActiveBranch(chosen.name);
                onToast(`Switched active workspace to ${chosen.name}`);
              }}
            />
          ))}
        </section>
      </main>

      {/* Add / Edit Branch Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#2684E8]">
                  BRANCH REGISTRY
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold text-[#101828]">
                  {editingBranch ? 'Edit Branch Configuration' : 'Add Study Branch'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Branch Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Viman Nagar Study Hub"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Full Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, Landmark, City, PIN"
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Branch Lead
                  </label>
                  <input
                    type="text"
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    placeholder="Lead Staff Name"
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Phone Helpline
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Desks
                  </label>
                  <input
                    type="number"
                    value={totalSeats}
                    onChange={(e) => setTotalSeats(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12.5px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Lockers
                  </label>
                  <input
                    type="number"
                    value={lockerCount}
                    onChange={(e) => setLockerCount(e.target.value)}
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2.5 text-[12.5px] text-[#101828]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#344054]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as BranchOperationalStatus)
                    }
                    className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-2 text-[12px] text-[#101828]"
                  >
                    <option value="active">Live</option>
                    <option value="expanding">Expanding</option>
                    <option value="maintenance">Maint.</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#344054]">
                  Daily Opening Hours
                </label>
                <input
                  type="text"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                  className="mt-1 h-[40px] w-full rounded-[10px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828] focus:border-[#2684E8] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveBranch}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Branch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
