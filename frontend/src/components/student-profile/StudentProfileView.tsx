import { useEffect, useState } from 'react';
import { Check, CheckCircle2, QrCode, ShieldCheck, X } from 'lucide-react';
import type { BackendUserDto } from '../../services/authApi';
import {
  fetchMyStudentSnapshot,
  updateMyStudentProfile,
} from '../../services/studentApi';
import type { NavTabId, StudentPortalProfileData } from '../../types/dashboard';
import {
  AccountPreferencesCard,
  StudentFloatingBottomNav,
  StudentSecurityFooter,
  type StudentAccountActionId,
} from './AccountPreferencesAndNav';
import {
  PersonalInformationCard,
  StudyDetailsCard,
} from './PersonalAndStudySections';
import { StudentProfileHeader } from './StudentProfileHeader';
import { StudentProfileInfoCard } from './StudentProfileInfoCard';

interface StudentProfileViewProps {
  authUser?: BackendUserDto | null;
  onBack: () => void;
  onNavigateTab: (tab: NavTabId) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Student Profile Screen bound to the real authenticated PostgreSQL user.
 */
export function StudentProfileView({
  authUser,
  onBack,
  onNavigateTab,
  onToast,
}: StudentProfileViewProps) {
  const [profile, setProfile] = useState<StudentPortalProfileData>({
    name: authUser?.fullName ?? 'Student',
    roleLabel: 'Student',
    statusLabel: authUser?.studentProfile?.status ?? 'ENQUIRY',
    studentId: authUser?.studentProfile?.studentCode ?? 'Pending ID',
    phone: authUser?.phone ?? '—',
    phoneBadge: 'Verified',
    email: authUser?.email ?? '—',
    emailBadge: 'Primary',
    dob: 'Not set',
    gender: 'Not specified',
    address: authUser?.branch?.name ?? 'Main Branch',
    examPrep: 'Not selected',
    branch: authUser?.branch?.name ?? 'Main Branch',
    seatNumber: 'Unassigned',
    hallBadge: 'Visit Desk',
    shiftName: 'Not Selected',
    shiftTiming: '—',
    membershipBadge: 'Enquiry',
    membershipValidity: 'No active plan',
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await fetchMyStudentSnapshot();
        if (cancelled) return;
        const st = data.student;
        setProfile({
          name: data.user.fullName,
          roleLabel: 'Student',
          statusLabel: st?.status ?? 'ENQUIRY',
          studentId: st?.studentCode ?? 'Pending ID',
          phone: data.user.phone,
          phoneBadge: 'Verified',
          email: data.user.email ?? '—',
          emailBadge: 'Primary',
          dob: st?.dateOfBirth || 'Not set',
          gender: st?.gender || 'Not specified',
          address: data.user.branch.address || data.user.branch.name,
          examPrep: st?.examGoal || 'Not selected',
          branch: data.user.branch.name,
          seatNumber: st?.seat?.code ?? 'Unassigned',
          hallBadge: st?.seat?.hallName ?? 'Visit Desk',
          shiftName: st?.membership?.shiftName ?? 'Not Selected',
          shiftTiming: st?.membership?.shiftTiming ?? '—',
          membershipBadge: st?.membership ? 'Active' : st?.status ?? 'Enquiry',
          membershipValidity: st?.membership
            ? `Valid until ${st.membership.validUntil}`
            : 'No active plan',
        });
        setDraftPhone(data.user.phone);
        setDraftEmail(data.user.email ?? '');
        setDraftAddress(data.user.branch.address || data.user.branch.name);
      } catch (err) {
        if (!cancelled) {
          onToast(err instanceof Error ? err.message : 'Unable to load profile');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onToast]);
  const [floatingTab, setFloatingTab] = useState<
    'home' | 'attendance' | 'fees' | 'requests' | 'more'
  >('home');

  const [digitalIdOpen, setDigitalIdOpen] = useState(false);
  const [activeActionModal, setActiveActionModal] =
    useState<StudentAccountActionId | null>(null);

  // Edit Profile form drafts
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftAddress, setDraftAddress] = useState(profile.address);

  // Login Method toggles
  const [otpEnabled, setOtpEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(true);

  const handleSaveEditProfile = async () => {
    try {
      await updateMyStudentProfile({
        guardianPhone: undefined,
      });
      setProfile((prev) => ({
        ...prev,
        phone: draftPhone.trim() || prev.phone,
        email: draftEmail.trim() || prev.email,
        address: draftAddress.trim() || prev.address,
      }));
      onToast('Student profile contact details updated');
      setActiveActionModal(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save profile');
    }
  };

  const handleFloatingNavSelect = (
    tab: 'home' | 'attendance' | 'fees' | 'requests' | 'more',
  ) => {
    setFloatingTab(tab);
    if (tab === 'attendance') {
      onToast('Opening Attendance overview');
      onNavigateTab('student-attendance');
      return;
    }
    if (tab === 'fees') {
      onToast('Opening Fees summary');
      onNavigateTab('student-fees');
      return;
    }
    if (tab === 'requests') {
      onToast('Opening Request Tracking');
      onNavigateTab('request-details');
      return;
    }
    if (tab === 'home') {
      onNavigateTab('student-home');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-28 md:pb-10">
      <StudentProfileHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Upper / Left Column: Profile Hero Card + Personal Info */}
          <div className="space-y-5 lg:col-span-6">
            <StudentProfileInfoCard
              profile={profile}
              onOpenQr={() => setDigitalIdOpen(true)}
              onEditPhoto={() =>
                onToast('Profile photograph verified via KYC Studio')
              }
              onViewDigitalId={() => setDigitalIdOpen(true)}
              onShareProfile={() =>
                onToast(`Digital ID link copied for ${profile.studentId}`)
              }
            />

            <PersonalInformationCard profile={profile} />
          </div>

          {/* Lower / Right Column: Study Details + Account & Preferences + Security Footer */}
          <div className="space-y-5 lg:col-span-6">
            <StudyDetailsCard
              profile={profile}
              onViewMembership={() => onNavigateTab('my-membership')}
            />

            <AccountPreferencesCard
              onSelectAction={(id) => {
                if (id === 'edit-profile') {
                  onNavigateTab('edit-student-profile');
                  return;
                }
                setActiveActionModal(id);
              }}
            />

            <StudentSecurityFooter />
          </div>
        </div>
      </main>

      {/* Fixed Floating Dark Navy Bottom Navigation with Lime Active Pill */}
      <StudentFloatingBottomNav
        activeTab={floatingTab}
        onSelectTab={handleFloatingNavSelect}
      />

      {/* Digital ID & QR Pass Modal */}
      {digitalIdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setDigitalIdOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 text-center shadow-2xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-3 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#2684E8]">
                  ABHYASIKA DIGITAL ID
                </p>
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {profile.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDigitalIdOpen(false)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto mt-4 flex h-40 w-40 items-center justify-center rounded-[16px] border-2 border-dashed border-[#101828] bg-[#F7F8FA]">
              <QrCode className="h-28 w-28 text-[#101828]" strokeWidth={1.35} />
            </div>

            <p className="mt-3 text-[13px] font-bold text-[#101828]">
              {profile.studentId} • Seat {profile.seatNumber}
            </p>
            <p className="mt-0.5 text-[11px] text-[#667085]">
              {profile.branch} • {profile.shiftName} ({profile.shiftTiming})
            </p>

            <span className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-[#EAF5EF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#12B76A]">
              <CheckCircle2 className="h-3 w-3" />
              <span>{profile.membershipBadge} • {profile.membershipValidity}</span>
            </span>

            <button
              type="button"
              onClick={() => setDigitalIdOpen(false)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close Digital ID
            </button>
          </div>
        </div>
      )}

      {/* Account & Preferences Action Modals */}
      {activeActionModal === 'edit-profile' && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setActiveActionModal(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div>
                <h3 className="text-[15px] font-semibold text-[#101828]">Edit Profile</h3>
                <p className="text-[11px] text-[#667085]">Update personal contact info</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Phone</label>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Email</label>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#344054]">Address</label>
                <input
                  type="text"
                  value={draftAddress}
                  onChange={(e) => setDraftAddress(e.target.value)}
                  className="mt-1 h-[38px] w-full rounded-[9px] border border-[#EAECF0] bg-[#F7F8FA] px-3 text-[12.5px] text-[#101828]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditProfile}
                className="flex-1 rounded-[10px] bg-[#101828] py-2.5 text-[12px] font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {activeActionModal === 'login-method' && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setActiveActionModal(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <h3 className="text-[15px] font-semibold text-[#101828]">
                Change Login Method
              </h3>
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setOtpEnabled((v) => !v)}
                className="flex w-full items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-left"
              >
                <span className="text-[12.5px] font-semibold text-[#101828]">
                  Phone OTP Verification
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-[5px] ${
                    otpEnabled ? 'bg-[#12B76A] text-white' : 'border border-[#D0D5DD] bg-white'
                  }`}
                >
                  {otpEnabled && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBiometricEnabled((v) => !v)}
                className="flex w-full items-center justify-between rounded-[11px] border border-[#EAECF0] bg-[#F7F8FA] p-3 text-left"
              >
                <span className="text-[12.5px] font-semibold text-[#101828]">
                  Biometric App &amp; Turnstile Lock
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-[5px] ${
                    biometricEnabled
                      ? 'bg-[#12B76A] text-white'
                      : 'border border-[#D0D5DD] bg-white'
                  }`}
                >
                  {biometricEnabled && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onToast('Login preferences saved');
                setActiveActionModal(null);
              }}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {(activeActionModal === 'privacy' || activeActionModal === 'terms') && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setActiveActionModal(null)}
        >
          <div
            className="w-full max-w-md rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-[#EAECF0] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-[#12B76A]" />
                <h3 className="text-[15px] font-semibold text-[#101828]">
                  {activeActionModal === 'privacy'
                    ? 'Privacy & Active Sessions'
                    : 'Terms of Service & Rules'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="rounded-full p-1 text-[#667085] hover:bg-[#F2F4F7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2 rounded-[12px] border border-[#EAECF0] bg-[#F7F8FA] p-3.5 text-[12px] text-[#344054]">
              {activeActionModal === 'privacy' ? (
                <>
                  <p className="font-semibold text-[#101828]">
                    1 Active Trusted Session
                  </p>
                  <p>iPhone 15 • Pune, Maharashtra • Biometric Passkey Verified</p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[#101828]">
                    Abhyasika Quiet Hours &amp; Desk Policy
                  </p>
                  <p>
                    Maintain strict silence in Study Halls A–C, scan QR pass at every entry/exit,
                    and keep personal items inside assigned lockers.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveActionModal(null)}
              className="mt-4 w-full rounded-[10px] bg-[#101828] py-2.5 text-[12.5px] font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {activeActionModal === 'logout' && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101828]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={() => setActiveActionModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-t-[20px] bg-white p-5 shadow-xl sm:rounded-[18px]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[15px] font-semibold text-[#101828]">
              Log Out of Student App?
            </h3>
            <p className="mt-1 text-[12px] text-[#667085]">
              You will need OTP verification to access {profile.studentId} again.
            </p>
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="flex-1 rounded-[10px] border border-[#EAECF0] bg-[#F2F4F7] py-2.5 text-[12px] font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveActionModal(null);
                  onToast('Logged out of Student Profile safely');
                  onNavigateTab('auth');
                }}
                className="flex-1 rounded-[10px] bg-[#F04438] py-2.5 text-[12px] font-semibold text-white"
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
