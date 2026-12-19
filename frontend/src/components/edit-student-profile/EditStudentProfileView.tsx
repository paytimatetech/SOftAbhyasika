import { useEffect, useState } from 'react';
import type { BackendUserDto } from '../../services/authApi';
import {
  fetchMyStudentSnapshot,
  updateMyStudentProfile,
} from '../../services/studentApi';
import type { EditStudentProfileFormState } from '../../types/dashboard';
import {
  EditProfileHeader,
  ProfilePhotoEditor,
} from './EditProfileHeaderAndPhoto';
import {
  AcademicFocusCard,
  DeskAllocationNoticeCard,
  EditProfileBottomBar,
  EditProfileSuccessToast,
  PersonalDetailsCard,
} from './EditProfileSections';

interface EditStudentProfileViewProps {
  authUser?: BackendUserDto | null;
  onBack: () => void;
  onCancel: () => void;
  onSaveProfile?: (updated: EditStudentProfileFormState) => void;
  onToast: (message: string) => void;
}

/**
 * Full-screen responsive Edit Student Profile screen connected to PostgreSQL `/api/student/me`.
 */
export function EditStudentProfileView({
  authUser,
  onBack,
  onCancel,
  onSaveProfile,
  onToast,
}: EditStudentProfileViewProps) {
  const [form, setForm] = useState<EditStudentProfileFormState>({
    fullName: authUser?.fullName ?? '',
    registeredPhone: authUser?.phone ?? '',
    email: authUser?.email ?? '',
    guardianPhone: '',
    dob: '',
    gender: 'Male',
    address: authUser?.branch?.name ?? '',
    examFocus: '',
    photoVariant: 0,
  });
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await fetchMyStudentSnapshot();
        if (cancelled) return;
        setForm({
          fullName: data.user.fullName,
          registeredPhone: data.user.phone,
          email: data.user.email ?? '',
          guardianPhone: data.student?.guardianPhone ?? '',
          dob: data.student?.dateOfBirth ?? '',
          gender: data.student?.gender || 'Male',
          address: data.user.branch.address || data.user.branch.name,
          examFocus: data.student?.examGoal ?? '',
          photoVariant: 0,
        });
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

  const updateField = <K extends keyof EditStudentProfileFormState>(
    key: K,
    val: EditStudentProfileFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async () => {
    if (!form.fullName.trim()) {
      onToast('Please enter your full name');
      return;
    }

    try {
      await updateMyStudentProfile({
        fullName: form.fullName.trim(),
        guardianPhone: form.guardianPhone.trim(),
        dateOfBirth: form.dob.trim(),
        gender: form.gender,
        examGoal: form.examFocus.trim(),
      });
      setShowSuccessToast(true);
      onSaveProfile?.(form);
      onToast('Student profile saved to database');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save student profile');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-32 md:pb-24">
      <EditProfileHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <ProfilePhotoEditor
          name={form.fullName || 'Student'}
          photoVariant={form.photoVariant}
          customPhotoUrl={customPhotoUrl}
          onSelectCustomPhoto={(url) => {
            setCustomPhotoUrl(url);
            onToast('New profile photo selected');
          }}
          onCyclePhotoVariant={() => {
            setCustomPhotoUrl(null);
            updateField('photoVariant', form.photoVariant + 1);
            onToast('Profile avatar style updated');
          }}
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="lg:col-span-7">
            <PersonalDetailsCard form={form} onUpdateField={updateField} />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <AcademicFocusCard
              examFocus={form.examFocus}
              onChangeExamFocus={(val) => updateField('examFocus', val)}
            />

            <DeskAllocationNoticeCard />
          </div>
        </div>
      </main>

      <EditProfileSuccessToast
        isVisible={showSuccessToast}
        onClose={() => setShowSuccessToast(false)}
      />

      <EditProfileBottomBar onCancel={onCancel} onSave={() => void handleSave()} />
    </div>
  );
}
