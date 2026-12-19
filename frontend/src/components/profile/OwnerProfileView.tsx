import { useEffect, useState } from 'react';
import { Calendar, Mail, Phone, ShieldCheck, X } from 'lucide-react';
import {
  ACCOUNT_IDENTITY_ROWS,
  OWNER_ACCOUNT_DATA,
  SECURITY_GOVERNANCE_ROWS,
  SUPPORT_LEGAL_ROWS,
} from '../../data/mockOwnerProfile';
import {
  fetchOwnerProfileData,
  updateOwnerProfileData,
} from '../../services/ownerApi';
import type { OwnerProfileSettingRow } from '../../types/dashboard';
import { OwnerProfileCard } from './OwnerProfileCard';
import {
  AccountActionButton,
  ApplicationVersionFooter,
  ContactInformationRow,
  OwnerLogoutButton,
  OwnerProfileHeader,
  ProfileSectionHeader,
  ProfileSettingsRow,
  VerificationBadge,
} from './ProfileParts';

interface OwnerProfileViewProps {
  onOpenOwnerSettings: () => void;
  onLogoutSuccess: () => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Owner Profile & Account Management screen (Screen 11).
 */
export function OwnerProfileView({
  onOpenOwnerSettings,
  onLogoutSuccess,
  onToast,
}: OwnerProfileViewProps) {
  const [ownerData, setOwnerData] = useState(OWNER_ACCOUNT_DATA);
  const [activeRow, setActiveRow] = useState<OwnerProfileSettingRow | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const [editName, setEditName] = useState(ownerData.name);
  const [editPhone, setEditPhone] = useState(ownerData.phone);
  const [editEmail, setEditEmail] = useState(ownerData.email);
  const [loginMethod, setLoginMethod] = useState<'Password + 2FA' | 'Owner Hardware PIN'>(
    'Password + 2FA',
  );

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetchOwnerProfileData();
        setOwnerData((prev) => ({
          ...prev,
          initials: res.profile.initials,
          name: res.profile.name,
          location: res.profile.location,
          branchContext: res.profile.branchContext,
          phone: res.profile.phone,
          email: res.profile.email,
          tenure: res.profile.tenure,
        }));
      } catch {
        // Retain fallback safely if offline
      }
    })();
  }, []);

  const handleSaveProfile = async () => {
    const trimmedName = editName.trim() || ownerData.name;
    const parts = trimmedName.split(/\s+/);
    const nextInitials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    try {
      await updateOwnerProfileData({
        fullName: trimmedName,
        email: editEmail.trim() || undefined,
      });
      setOwnerData((prev) => ({
        ...prev,
        name: trimmedName,
        initials: nextInitials,
        phone: editPhone.trim() || prev.phone,
        email: editEmail.trim() || prev.email,
      }));
      setEditModalOpen(false);
      onToast('Owner profile saved to PostgreSQL');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to update profile');
    }
  };

  return (
    <div className="flex w-full flex-col">
      {/* 2. Application Header */}
      <OwnerProfileHeader
        onEditClick={() => {
          setEditName(ownerData.name);
          setEditPhone(ownerData.phone);
          setEditEmail(ownerData.email);
          setEditModalOpen(true);
        }}
        onProfileClick={onOpenOwnerSettings}
      />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-5 lg:px-8">
        {/* Top Summary Grid: Owner Profile Card + Contact & Verification */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <OwnerProfileCard
              initials={ownerData.initials}
              name={ownerData.name}
              location={ownerData.location}
              branchContext={ownerData.branchContext}
            />
          </div>

          {/* 4. Contact & Verification */}
          <section aria-label="Contact and Verification" className="lg:col-span-7">
            <ProfileSectionHeader
              title="CONTACT & VERIFICATION"
              rightContent={<VerificationBadge label="Verified Account" />}
            />

            <div className="overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              <ContactInformationRow
                icon={<Phone className="h-4 w-4" strokeWidth={1.85} />}
                label="Phone"
                value={ownerData.phone}
                verified
              />
              <ContactInformationRow
                icon={<Mail className="h-4 w-4" strokeWidth={1.85} />}
                label="Email Address"
                value={ownerData.email}
              />
              <ContactInformationRow
                icon={<Calendar className="h-4 w-4" strokeWidth={1.85} />}
                label="Tenure"
                value={ownerData.tenure}
                isLast
              />
            </div>
          </section>
        </div>

        {/* Settings Categories Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* 5. Account & Identity */}
          <section aria-label="Account and Identity" className="lg:col-span-4">
            <ProfileSectionHeader title="ACCOUNT & IDENTITY" />
            <div className="overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              {ACCOUNT_IDENTITY_ROWS.map((row, idx) => (
                <ProfileSettingsRow
                  key={row.id}
                  row={row}
                  onClick={setActiveRow}
                  isLast={idx === ACCOUNT_IDENTITY_ROWS.length - 1}
                />
              ))}
            </div>
          </section>

          {/* 6. Security & Governance */}
          <section aria-label="Security and Governance" className="lg:col-span-4">
            <ProfileSectionHeader title="SECURITY & GOVERNANCE" />
            <div className="overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              {SECURITY_GOVERNANCE_ROWS.map((row, idx) => (
                <ProfileSettingsRow
                  key={row.id}
                  row={row}
                  onClick={setActiveRow}
                  isLast={idx === SECURITY_GOVERNANCE_ROWS.length - 1}
                />
              ))}
            </div>
          </section>

          {/* 7. Support & Legal */}
          <section aria-label="Support and Legal" className="lg:col-span-4">
            <ProfileSectionHeader title="SUPPORT & LEGAL" />
            <div className="overflow-hidden rounded-[16px] border border-[#EAECF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
              {SUPPORT_LEGAL_ROWS.map((row, idx) => (
                <ProfileSettingsRow
                  key={row.id}
                  row={row}
                  onClick={setActiveRow}
                  isLast={idx === SUPPORT_LEGAL_ROWS.length - 1}
                />
              ))}
            </div>
          </section>
        </div>

        {/* 8. Account Action Buttons + 9. Application Version Info */}
        <div className="mx-auto w-full max-w-[520px] space-y-2.5 pt-1">
          <AccountActionButton
            iconType="edit"
            label="Edit Profile"
            onClick={() => {
              setEditName(ownerData.name);
              setEditPhone(ownerData.phone);
              setEditEmail(ownerData.email);
              setEditModalOpen(true);
            }}
          />

          <AccountActionButton
            iconType="security"
            label="Change Password / Login Method"
            onClick={() => setPasswordModalOpen(true)}
          />

          <OwnerLogoutButton onClick={() => setLogoutModalOpen(true)} />

          <ApplicationVersionFooter />
        </div>
      </main>

      {/* Row Inspector Modal */}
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
              {activeRow.details.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-2">
                  <span className="text-[#667085]">{item.label}</span>
                  <span className="text-right font-semibold text-[#101828]">{item.value}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveRow(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setEditModalOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">Edit Owner Profile</h3>
                <p className="text-[12px] text-[#667085]">Update verified account contact details</p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Owner Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">Phone</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#344054]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="h-[40px] w-full rounded-[8px] border border-[#EAECF0] bg-[#F2F4F7] px-3 text-[13px] font-medium text-[#101828] focus:border-[#2684E8] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveProfile}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Save Profile Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Password / Login Method Modal */}
      {passwordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setPasswordModalOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[440px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  Change Password / Login Method
                </h3>
                <p className="text-[12px] text-[#667085]">2FA Enabled • Last updated 45 days ago</p>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                className="rounded-full border border-[#EAECF0] p-1 text-[#667085]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5 space-y-3 text-[12.5px]">
              <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] p-1">
                {(['Password + 2FA', 'Owner Hardware PIN'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setLoginMethod(method)}
                    className={`rounded-[8px] py-2 text-[11.5px] font-semibold transition-all ${
                      loginMethod === method
                        ? 'bg-[#101828] text-white'
                        : 'text-[#475467] hover:text-[#101828]'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-[10px] border border-[#A6F4C5] bg-[#EAF5EF] px-3 py-2 text-[11.5px] font-medium text-[#027A48]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>2FA protection remains active across all owner sessions.</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPasswordModalOpen(false);
                  onToast(`Updated primary login method to ${loginMethod}`);
                }}
                className="w-full rounded-[10px] bg-[#101828] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D2939]"
              >
                Update Security Method
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setLogoutModalOpen(false)}
        >
          <div
            className="w-full rounded-t-[20px] bg-white p-4 pb-6 shadow-xl sm:max-w-[400px] sm:rounded-[20px] sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">Log Out of Owner Account?</h3>
            <p className="mt-1 text-[12.5px] text-[#667085]">
              Session for {ownerData.name} ({ownerData.branchContext}) will be closed safely.
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12.5px] font-semibold text-[#101828]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLogoutModalOpen(false);
                  onLogoutSuccess();
                }}
                className="flex-1 rounded-[10px] bg-[#F04438] py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#D92D20]"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
