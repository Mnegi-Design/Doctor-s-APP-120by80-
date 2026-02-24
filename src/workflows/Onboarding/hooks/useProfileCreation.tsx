import { useState, createContext, useContext } from "react";

import { useAuth } from "shared/hooks";

import type { DocumentPickerAsset } from "expo-document-picker";
import type { ImagePickerAsset } from "expo-image-picker";

function safeAddString(fd: FormData, key: string, value: string) {
  if (typeof value !== "string") {
    throw new Error(`Invalid data type for field ${key}`);
  }
  if (value) {
    fd.append(`${key}`, value);
  }
}

const ProfileCreationContext = createContext<ReturnType<
  typeof useProfileCreation
> | null>(null);

interface ProfileFormState {
  dob: string;
  gender: string;
  address: string;
  pincode: string;
  profileImage: ImagePickerAsset[] | DocumentPickerAsset[];
  panCard: ImagePickerAsset[] | DocumentPickerAsset[];
  // education details form
  registrationNumber: string;
  registrationState: string;
  registrationYear: string;
  educationalQualifications: string[];
  qualificationCertificates: Record<
    string,
    ImagePickerAsset[] | DocumentPickerAsset[]
  >;
  // professional details form
  specialization: string;
  hospitalAffiliation: string;
  experienceYears: string;
  consultationLanguages: string[];
  noteworthyExperiences: string;
}

const defaultProfileFormState: ProfileFormState = {
  dob: "",
  gender: "",
  address: "",
  pincode: "",
  profileImage: [],
  panCard: [],
  // education details form
  registrationNumber: "",
  registrationState: "",
  registrationYear: "",
  educationalQualifications: [],
  qualificationCertificates: {},
  // professional details form
  specialization: "",
  hospitalAffiliation: "",
  experienceYears: "",
  consultationLanguages: [],
  noteworthyExperiences: "",
};

function useProfileCreation() {
  const { userDetail, api } = useAuth();
  const [formState, setFormState] = useState<ProfileFormState>(
    defaultProfileFormState
  );

  function updateField<
    K extends Exclude<
      keyof ProfileFormState,
      "qualificationCertificates" | "profileImage" | "panCard"
    >
  >(key: K, value: ProfileFormState[K]) {
    setFormState((prev) => ({ ...prev, [key]: value }));
  }

  /**
   * Adds documents or images to the form state, specifically profileImage
   * and panCard data
   */
  function addDocuments<
    K extends "profileImage" | "panCard" | "qualificationCertificates"
  >(key: K, value: ProfileFormState[K]) {
    if (key === "qualificationCertificates") {
      setFormState((prev) => ({
        ...prev,
        qualificationCertificates: {
          ...prev.qualificationCertificates,
          ...(value as ProfileFormState["qualificationCertificates"]),
        },
      }));
    } else {
      setFormState((prev) => ({ ...prev, [key]: value }));
    }
  }

  /**
   * Create a FormData object from the form state, it does the following
   * to process the state correctly:
   * 1. Create a FormData object from the state, ensuring keys are consistent
   * with the backend requirements
   * 2. Handles file uploads and attaches the appropriate value (key) to the
   * form data after file uploads are successful.
   */
  async function createFormData(): Promise<FormData> {
    const fd = new FormData();
    const user = { id: Number(userDetail.user.id) };

    // add the simple string fields to the form data
    (
      [
        "dob",
        "gender",
        "address",
        "pincode",
        "registrationNumber",
        "registrationState",
        "registrationYear",
        "specialization",
        "hospitalAffiliation",
        "experienceYears",
        "noteworthyExperiences",
      ] as (keyof ProfileFormState)[]
    ).forEach((key) => {
      safeAddString(fd, `user[${key}]`, formState[key] as string);
    });
    // create form data for educationalQualifications as array
    formState.educationalQualifications.forEach((qualification) => {
      safeAddString(fd, "user[educationalQualifications][]", qualification);
    });
    // create form data for consultationLanguages as array
    formState.consultationLanguages.forEach((lang) => {
      safeAddString(fd, "user[consultationLanguages][]", lang);
    });

    // Uploaders for qualification certificates
    const qualifications = formState.educationalQualifications;
    const qualificationUploaders = qualifications.map((qual) => {
      if (!formState.qualificationCertificates[qual]) {
        throw new Error(`Qualification certificate for ${qual} not found`);
      }
      return api.newUploader({
        files: formState.qualificationCertificates[qual],
        user,
        metadata: {
          document: "Education Certificate",
          purpose: "Qualification Verification",
          qualification: qual,
        },
      });
    });

    // Uploader for PAN Card
    const panCard = formState["panCard"];
    if (!panCard || panCard.length === 0) {
      throw new Error("please call submit after validation");
    }
    const panCardUploader = api.newUploader({
      files: panCard,
      user,
      metadata: {
        document: "PAN Card",
        purpose: "ID proof",
      },
    });

    // Uploader for profile image
    const profileImage = formState["profileImage"];
    if (!profileImage || profileImage.length === 0) {
      throw new Error("please call submit after validation");
    }
    const profileImageUploader = api.newUploader({
      files: profileImage,
      user,
      metadata: {
        document: "Profile Image",
        purpose: "Profile Image",
      },
    });

    try {
      const [profileImageResult, panCardResult, ...qualificationResults] =
        // Execute all the uploaders in parallel
        await Promise.all([
          profileImageUploader.upload().then((r) => r.map(raiseIfFailed)),
          panCardUploader.upload().then((r) => r.map(raiseIfFailed)),
          ...qualificationUploaders.map((uploader) =>
            uploader.upload().then((r) => r.map(raiseIfFailed))
          ),
        ]);
      // update the form data with the ouputs
      fd.append("user[profileImage]", profileImageResult[0]);
      fd.append("user[panCard]", panCardResult[0]);
      qualifications.forEach((qual, index) => {
        fd.append(
          `user[qualificationCertificates][${qual}]`,
          qualificationResults[index][0]
        );
      });
    } catch (error) {
      throw error;
    }

    return fd;
  }

  async function submitHandler() {
    const fd = await createFormData().catch((e) => {
      // log to slack the error message
      throw new Error("Error in form inputs, please check inputs");
    });
    await api.submitProfile(fd, userDetail.user.id.toString());
  }

  return { formState, updateField, addDocuments, submitHandler };
}

export function ProfileCreationFormProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useProfileCreation();
  return (
    <ProfileCreationContext.Provider value={value}>
      {children}
    </ProfileCreationContext.Provider>
  );
}

export function useProfileForm() {
  const context = useContext(ProfileCreationContext);
  if (!context) {
    throw new Error(
      "useProfileCreationFormContext must be used within a " +
        "ProfileCreationFormProvider"
    );
  }
  return context;
}

function raiseIfFailed<T>(result: PromiseSettledResult<T>): T {
  if (result.status === "rejected") {
    throw result.reason instanceof Error
      ? result.reason
      : new Error(String(result.reason));
  }
  return result.value;
}
