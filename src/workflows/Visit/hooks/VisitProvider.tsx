import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { DefaultLoader, Toast } from "shared/components";
import { useAuth } from "shared/hooks";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  complaintExtractor,
  type WorkingComplaint,
  validations as complaintValidations,
} from "./useComplaint";
import { vitalExtractor, type WorkingVital } from "./useVitals";
import {
  type WorkingAllergy,
  allergyExtractor,
  validations as allergyValidations,
} from "./useAllergies";
import type { Medicine } from "../components/medicines/form";
import { addDays } from "date-fns";

import type { FollowUpType } from "../components/FollowUp";
import type { Api } from "data/api";
import type { VisitInfo } from "../types";

export interface ListDiagnosis {
  id: string | number;
  shortDesc: string;
}

export interface ListExercise {
  id: string | number;
  name: string;
  description?: string;
}

export interface ListDietNote {
  id: string | number;
  note: string;
}

export interface ListTest {
  id: string | number;
  testName: string;
  testType?: "pathology" | "radiology"; // To distinguish between the two types
}

type SubmissionData = {
  workingVitals: WorkingVital | undefined;
  workingComplaints: WorkingComplaint[];
  workingAllergies: WorkingAllergy[];
  medications: Medicine[];
  diagnosis: {
    diagnoses: ListDiagnosis[];
    diagnosisType: "provisional" | "final" | "differential";
  };
  referral: { department: string; center: string; note: string };
  doctorNote: string;
  patientNote: string;
  exerciseNotes: ListExercise[];
  dietNotes: ListDietNote[];
  testingCodes: { pathology: ListTest[]; radiology: ListTest[] };
  followUpDate: string | undefined;
  followUpType: FollowUpType;
};

const VisitContext = createContext<{
  data: Awaited<ReturnType<Api["getVisitDetails"]>> | null;
  visitInfo: VisitInfo;
  // This is the function which is to be used by hooks to update the
  // data object which will be submitted
  updateSubmissionData: <T extends keyof SubmissionData>(
    key: T,
    value: SubmissionData[T]
  ) => void;
  // This is the ref object which can be used by hooks in it's children
  // to get the data to be submitted as an object
  submissionData: RefObject<SubmissionData>;
  submitPrescription: () => Promise<void>;
} | null>(null);

// TODO: This provider is being used throughout each of the pages for now
// however, the context should be used to wrap the entire workflow as
// appropriate
/**
 * This is the provider which is used to wrap the entire visit workflow.
 * It is responsible for fetching the visit details and providing the
 * data to the hooks.
 *
 * The provider doesn't render children until the visit details are loaded
 * so children component can directly access the data without having to
 * worry about the loading state.
 *
 * TODO: Error state is not being managed presently.
 */
export function VisitProvider({
  visitInfo,
  children,
}: {
  visitInfo: VisitInfo;
  children: React.ReactNode;
}) {
  // This ensures that individual form submissions of things like, complaints, vitals
  // etc. are not causing a full re-render of the entire provider tree.
  const submissionData = useRef<SubmissionData>({
    workingVitals: undefined,
    workingComplaints: [],
    workingAllergies: [],
    medications: [],
    diagnosis: { diagnoses: [], diagnosisType: "provisional" },
    referral: { department: "", center: "", note: "" },
    doctorNote: "",
    patientNote: "",
    exerciseNotes: [],
    dietNotes: [],
    testingCodes: { pathology: [], radiology: [] },
    followUpDate: addDays(new Date(), 5).toISOString(),
    followUpType: "consultation",
  });
  const submissionsDone = useRef({
    allergies: false,
    complaints: false,
    vitals: false,
  });
  const { visitId } = visitInfo;

  const { api } = useAuth();
  const [loading, setLoading] = useState(true);

  type VisitDetails = Awaited<ReturnType<typeof api.getVisitDetails>>;
  const [visitDetails, setVisitDetails] = useState<VisitDetails>(
    {} as VisitDetails
  );

  const updateSubmissionData = useCallback(
    <T extends keyof SubmissionData>(key: T, value: SubmissionData[T]) => {
      submissionData.current[key] = value;
      AsyncStorage.setItem(
        `submissionData_${visitId}`,
        JSON.stringify(submissionData.current),
        (err) => {
          if (err) {
            console.log("error in storing data: ", err);
            Toast.show({
              type: "error",
              text1: "Failed to store data",
              text2:
                "We are unable to store data locally, please do not navigate away until you have submitted the prescription",
            });
          }
        }
      );
    },
    [visitId]
  );

  useEffect(() => {
    let isMounted = true;
    api
      .getVisitDetails(visitId)
      .then((res) => {
        if (isMounted) {
          setVisitDetails(res);
          // invoke the extractor method of each relevant hook
          const { complaints, vital, allergies } = res.visit;
          // working complaints
          const wComplaints = complaintExtractor(complaints);
          // working allergies
          const wAllergies = allergyExtractor(allergies);
          // working vital
          let wVital = undefined;
          if (vital) {
            wVital = vitalExtractor(vital);
          }
          submissionData.current.workingComplaints = wComplaints;
          submissionData.current.workingVitals = wVital;
          submissionData.current.workingAllergies = wAllergies;
        }
      })
      // TODO: Actually this should be done before hand, and if the
      // updated data is received then
      .then(async () => {
        if (isMounted) {
          // This is helpful in testing
          // await AsyncStorage.removeItem(`submissionData_${visitId}`);
          try {
            const data = await AsyncStorage.getItem(
              `submissionData_${visitId}`
            );
            if (__DEV__) {
              console.log("\n\n\ndata from storage: ", data);
            }
            if (data) {
              submissionData.current = JSON.parse(data) as SubmissionData;
            }
          } catch (e) {
            // if storage couldn't be accessed that is fine, nothing needs to be done
            // but it could be reported to the back-end for assessment
          }
          setLoading(false);
        }
      })
      .catch((e) => {
        setLoading(false);
        throw e;
      });
    return () => {
      isMounted = false;
    };
  }, [api, visitId]);

  const submitPrescription = useCallback(async () => {
    const data = submissionData.current;
    if (data.workingVitals && !submissionsDone.current.vitals) {
      console.log("updating vitals");
      await updateVitals(visitId, data.workingVitals, api);
      submissionsDone.current.vitals = true;
    }
    if (
      data.workingComplaints.length > 0 &&
      !submissionsDone.current.complaints
    ) {
      console.log("updating complaints");
      await updateComplaints(visitId, data.workingComplaints, api);
      submissionsDone.current.complaints = true;
    }
    if (
      data.workingAllergies.length > 0 &&
      !submissionsDone.current.allergies
    ) {
      console.log("updating allergies");
      await updateAllergies(visitId, data.workingAllergies, api);
      submissionsDone.current.allergies = true;
    }
    console.log("saving prescription");
    await savePrescription(visitId, data, api);
    console.log("prescription saved");
    submissionsDone.current.allergies = false;
    submissionsDone.current.complaints = false;
    submissionsDone.current.vitals = false;
  }, [visitId, api]);

  if (loading) {
    return <DefaultLoader />;
  }

  // TODO: Plan handling of error state, i.e. when the visit details
  // do not load as expected

  // TODO: this is for debugging until the entire prescription workflow is
  // finalized
  console.log("visitDetails in provider:", visitDetails);
  return (
    <VisitContext.Provider
      value={{
        data: visitDetails,
        visitInfo,
        updateSubmissionData,
        submissionData,
        submitPrescription,
      }}
    >
      {children}
    </VisitContext.Provider>
  );
}

// TODO: Change the name of the hook to ensure that it adequately describes
// the data that is being returned
export function useVisit() {
  const value = useContext(VisitContext);
  if (!value) {
    throw new Error("useVisit must be used within a VisitProvider");
  }
  return value;
}

async function updateVitals(
  visitId: string | number,
  data: WorkingVital,
  api: Api
): Promise<void> {
  const id = data.id.value;
  // filter all the rejected items
  const rejected = Object.entries(data).filter(([_k, v]) => v.rejected);
  if (rejected.length === 0) return;
  // find if any rejected items have a missing reason
  const missingReason = rejected.find(([_k, v]) => v.reason.trim() === "");
  if (missingReason) {
    throw new Error("Rejection reason is required to reject a vital");
  }
  const submission = rejected.map(([k, v]) => ({
    label: k,
    reason: v.reason,
    status: "rejected",
  }));
  // make the api call to update the vitals which were rejected
  await api.updateVitals(visitId, id, { rejections: submission });
  return;
}

async function updateComplaints(
  visitId: string | number,
  data: WorkingComplaint[],
  api: Api
) {
  // Categorize complaints based on their state and changes
  const newComplaints = data.filter(
    (complaint) =>
      complaintValidations.isAdded(complaint) &&
      !complaintValidations.isDeleted(complaint)
  );

  const modifiedComplaints = data.filter(
    (complaint) =>
      !complaintValidations.isAdded(complaint) &&
      !complaintValidations.isDeleted(complaint) &&
      complaintValidations.isEdited(complaint)
  );

  const deletedComplaints = data.filter(
    (complaint) =>
      complaintValidations.isDeleted(complaint) &&
      !complaintValidations.isAdded(complaint)
  );

  // Prepare data for API submission
  const additions = newComplaints.map((complaint) => {
    let complaintId = complaint.complaintId || undefined;
    if (complaintId?.toString().toLowerCase().includes("new")) {
      complaintId = undefined;
    }
    return {
      complaintId,
      title: complaint.title,
      startDate: complaint.newStartDate || complaint.startDate,
    };
  });

  const updates = modifiedComplaints.map((complaint) => ({
    id: complaint.id,
    startDate: complaint.newStartDate,
  }));

  const removals = deletedComplaints.map((complaint) => ({
    id: complaint.id,
    status: "inactive", // Mark as inactive
  }));

  // Create the submission object
  const submissionData = {
    additions,
    updates,
    removals,
  };

  // TODO: Make the API call when ready
  await api.updateComplaints(visitId, submissionData);
}

async function updateAllergies(
  visitId: string | number,
  data: WorkingAllergy[],
  api: Api
) {
  const updated = data.filter(
    (a) => allergyValidations.isEdited(a) && !allergyValidations.isAdded(a)
  );
  const added = data.filter((a) => allergyValidations.isAdded(a));
  console.log("added: ", added);
  // allergies which were originally present cannot be removed only
  // their statuses can be changed so we need not worry about them

  const updates = updated.map((a) => ({
    id: a.id,
    currentStatus: a.newStatus,
    doctorNote: a.newDoctorNote,
  }));
  const additions = added
    .map((a) => {
      if (a.allergyId) {
        return {
          allergyId: a.allergyId,
          title: a.title,
          currentStatus: a.newStatus,
          remark: a.newDoctorNote,
          observation: a.observation,
        };
      }
      if (a.observation) {
        return {
          observation: a.observation,
          currentStatus: a.newStatus,
          remark: a.newDoctorNote,
        };
      }
      return null;
    })
    .filter(Boolean);

  await api.updateAllergies(visitId, {
    updates,
    additions,
  });
}

// TODO: look at breaking these up into smaller functions
async function savePrescription(
  visitId: string | number,
  data: Omit<
    SubmissionData,
    "workingAllergies" | "workingComplaints" | "workingVitals"
  >,
  api: Api
) {
  const {
    medications,
    diagnosis,
    referral,
    doctorNote,
    patientNote,
    exerciseNotes,
    dietNotes,
    testingCodes,
  } = data;

  const isNew = (id: string | number) =>
    id.toString().toLowerCase().startsWith("new-");

  const newMeds = medications
    .filter((m) => isNew(m.id))
    .map((m) => ({
      name: m.name,
      frequencyId: m.frequencyId,
      intakeDays: m.duration,
      durationUnits: m.durationUnits,
      intakeId: m.intakeId,
      dose: m.dose,
      specialInstruction: m.specialInstruction,
    }));
  const existingMeds = medications
    .filter((m) => !isNew(m.id))
    .map((m) => ({
      id: m.id,
      name: m.name,
      frequencyId: m.frequencyId,
      intakeDays: m.duration,
      durationUnits: m.durationUnits,
      intakeId: m.intakeId,
      dose: m.dose,
      specialInstruction: m.specialInstruction,
      isTemp: m.isTemp,
    }));

  const existingDiagnoses = diagnosis.diagnoses
    .filter((d) => !isNew(d.id))
    .map((d) => ({ id: d.id, shortDesc: d.shortDesc }));
  const customDiagnoses = diagnosis.diagnoses
    .filter((d) => isNew(d.id))
    .map((d) => ({ shortDesc: d.shortDesc }));

  const existingExercises = exerciseNotes
    .filter((e) => !isNew(e.id))
    .map((e) => ({
      id: e.id,
      name: e.name,
    }));
  const customExercises = exerciseNotes
    .filter((e) => isNew(e.id))
    .map((e) => ({
      name: e.name,
      // NOTE: The submission is already supporting the description field,
      // front-end implementation doesn't exist howver for it
      // description: e.description,
    }));

  const existingDietNotes = dietNotes
    .filter((d) => !isNew(d.id))
    .map((d) => ({ id: d.id, note: d.note }));
  const customDietNotes = dietNotes
    .filter((d) => isNew(d.id))
    .map((d) => ({ note: d.note }));

  const existingPathologyTests = testingCodes.pathology
    .filter((t) => !isNew(t.id))
    .map((t) => ({ id: t.id, testName: t.testName }));
  const customPathologyTests = testingCodes.pathology
    .filter((t) => isNew(t.id))
    .map((t) => ({ testName: t.testName }));
  const existingRadiologyTests = testingCodes.radiology
    .filter((t) => !isNew(t.id))
    .map((t) => ({ id: t.id, testName: t.testName }));
  const customRadiologyTests = testingCodes.radiology
    .filter((t) => isNew(t.id))
    .map((t) => ({ testName: t.testName }));

  await api.submitPrescription(visitId, {
    diagnosis: {
      diagnoses: { custom: customDiagnoses, existing: existingDiagnoses },
      diagnosisType: diagnosis.diagnosisType,
    },
    medications: { custom: newMeds, existing: existingMeds },
    // Referral is of the format {department: string, center: string, note: string}
    referral: Object.values(referral).some((v) => v.trim() !== "")
      ? referral
      : undefined,
    // plain string
    doctorNote: doctorNote.trim() !== "" ? doctorNote : undefined,
    // plain string
    patientNote: patientNote.trim() !== "" ? patientNote : undefined,
    exerciseNotes: { custom: customExercises, existing: existingExercises },
    dietNotes: { custom: customDietNotes, existing: existingDietNotes },
    testingCodes: {
      pathology: {
        custom: customPathologyTests,
        existing: existingPathologyTests,
      },
      radiology: {
        custom: customRadiologyTests,
        existing: existingRadiologyTests,
      },
    },
    followUp: {
      date: data.followUpDate,
      type: data.followUpType,
    },
  });
}
