import { useState } from 'react';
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
  onBack: () => void;
  onCancel: () => void;
  onSaveProfile?: (updated: EditStudentProfileFormState) => void;
  onToast: (message: string) => void;
}

const INITIAL_EDIT_PROFILE_FORM: EditStudentProfileFormState = {
  fullName: 'Rahul Sharma',
  registeredPhone: '+91 98765 43242',
  email: 'rahul@example.com',
  guardianPhone: '+91 94220 18293',
  dob: '12 Aug 2003',
  gender: 'Male',
  address: 'Flat 402, Shivneri Residency, Pune,\nMaharashtra 411041',
  examFocus: 'UPSC Civil Services (IAS/IPS)',
  photoVariant: 0,
};

/**
 * Full-screen responsive Edit Student Profile screen uniting photo editing, personal details, exam focus, and save confirmation.
 */
export function EditStudentProfileView({
  onBack,
  onCancel,
  onSaveProfile,
  onToast,
}: EditStudentProfileViewProps) {
  const [form, setForm] = useState<EditStudentProfileFormState>(
    INITIAL_EDIT_PROFILE_FORM,
  );
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(true);

  const updateField = <K extends keyof EditStudentProfileFormState>(
    key: K,
    val: EditStudentProfileFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = () => {
    if (!form.fullName.trim() || !form.email.trim() || !form.dob.trim()) {
      onToast('Please complete all required (*) fields');
      return;
    }

    setShowSuccessToast(true);
    onSaveProfile?.(form);
    onToast('Student profile saved');
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FA] pb-32 md:pb-24">
      <EditProfileHeader onBack={onBack} />

      <main className="mx-auto w-full max-w-[1440px] space-y-5 px-4 pt-4 md:px-6 md:pt-6 lg:px-8">
        <ProfilePhotoEditor
          name={form.fullName}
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

      <EditProfileBottomBar onCancel={onCancel} onSave={handleSave} />
    </div>
  );
}
