export {
  AppointmentsIndexResponse,
  AppointmentResponse,
  VisitResponse,
  AppointmentCurrentStatus,
  VisitSummaryResponse,
  PatientComplaintsResponse,
  PatientVitalsResponse,
  PatientDocumentsResponse,
  MedicalComplaintsResponse,
  MedicalDiagnosisResponse,
  DrugResponse,
  SupportedAppVersionsResponse,
  RequiredPolicyVersionsResponse,
  ValidateOtpResponse,
  ExerciseResponse,
  DietResponse,
  TestingCodesResponse,
  QualificationResponse,
  DrugFrequencyResponse,
  DrugIntakePatternResponse,
  StartCallResponse,
};

type AppointmentsIndexResponse = {
  data: AppointmentResponse[];
  totalRows: number;
};

type Status =
  | "Confirmed"
  | "Cancelled"
  | "Patient not present"
  | "Payment pending"
  | "Internal error";

type AppointmentCurrentStatus =
  | "Details being recorded"
  | "Submitted and waiting for review"
  | "Corrections awaited"
  | "Waiting for doctor"
  | "Doctor review"
  | "Consultation ongoing"
  | "Prescription being prepared"
  | "Checked out"
  | "Patient stepped out"
  | "Cancelled"
  | "Waiting for mso";

type AppointmentResponse = {
  id: number;
  status: Status;
  appointmentDatetime: string;
  bookingSource: "patient_app" | "mso" | "unknown";
  currentStatus?: AppointmentCurrentStatus;
  /** This is going to be an iso8601 string */
  currentStatusUpdatedAt?: string;
  // This is not implemented yet until the follow-up column is added to the
  // appointments table
  // isFollowUp: boolean;
  // this is being provided by the backend but isn't live presently
  // isSos: boolean;

  patient: PatientDetails & { lastCompletedVisitOn: string };
  createdAt: string;
  medicalComplaints: string[];
  isAvailable?: boolean;
  totalWaitingTime?: number;
  arrivedAt?: string;
  visitId?: number;

  // canUpdateMedicalRecords: boolean;
  // cancellable: boolean;
  // consultingLanguage: string;
  // TODO: add the below 2 to the
  // notes?: string[];
};

type PatientDetails = {
  id: number;
  title?: string;
  name: string;
  gender: string;
  profilePhotoUrl?: string;
  dob: string;
};

// Base Doctor type
interface Doctor {
  id: number;
  // Other doctor fields would be included here based on "api/v1/doctors/base"
  // Since that partial isn't provided in the shared files, I'm including likely fields
  name?: string;
  email?: string;
  gender?: string;
  designation?: string;
  // specialization?: string;
  sharesNotes: boolean;
}

// Lifestyle type
interface Lifestyle {
  id: number;
  title: string;
  currentStatus: "Current" | "Quit" | "Never";
  remark?: string;
  quitDate?: string;
  note: string;
  frequency?: string;
  quantity?: string;
  startDate?: string;
  unit?: string;
}

// Complaint type
interface Complaint {
  /**
   * The id here actually represents the PatientComplaint id, i.e. the id
   * of the complaint which is linked to the patient's record. This id is
   * different from the complaintId which is the id of the actual complaint
   * which is linked to this record.
   */
  id: number;
  /**
   * ComplaintId is the id of the complaint in the database, eg. Fever the
   * complaint itself is being identified in the database through this id,
   * this id is generally present for responses from the backend.
   */
  complaintId?: number;
  title: string;
  duration?: string;
  progression?: string;
  occurrence?: string;
  associatedSymptoms?: string;
  startDate?: string;
  endDate?: string | null;
  currentStatus?: string;
  remark?: string | null;
  observation?: string;
  createdAt: string;
  summary?: string;
}

// Medication type
interface Medication {
  id: number;
  name: string;
  remark?: string;
  strength?: string;
  type?: string;
  frequency?: {
    short?: string;
    full?: string;
  };
  duration?: string;
  status: number;
  createdAt: string;
  completeDrugName: string;
}

// Family History type
interface FamilyHistory {
  id: number;
  relationship: string;
  history: string;
}

// Allergy type
interface Allergy {
  id: number;
  /**
   * This is the id corresponding to the allergy list which is available
   * through the endpoint of allergies
   */
  allergyId?: number;
  observation?: string;
  currentStatus?:
    | "Known"
    | "Suspected"
    | "Confirmed"
    | "Not Allergic"
    | "Irrelevant";
  status: number;
  remark?: string;
  title?: string;
  approvedById?: number;
  approvedByName?: string;
  createdAt: string;
  updatedAt: string;
}

// Document attachment type
interface DocumentAttachment {
  type: string;
  url: string;
  name: string;
}

// Document type
interface Document {
  id: number;
  type: string;
  remark?: string;
  createdAt: string;
  attachments: DocumentAttachment[];
}

// Vital type
interface Vital {
  id: number;
  weightKg?: string;
  heightCm?: string;
  bmi?: {
    value?: string;
    status?: string;
  };
  bloodPressure?: {
    bps?: string;
    bpd?: string;
    units: string;
    measurementTime?: string;
  };
  pulse?: string;
  respirationRate?: string;
  temperatureC?: string;
  tempLocation?: string;
  oxygenSaturation?: string;
  headCircumferenceCm?: string;
  waistCircumferenceCm?: string;
  bloodGlucose?: {
    value: number;
    measurementTime?: string;
    measurementType?: string;
    units: string;
  };
  otherNotes?: string;
  remark?: string;
  status: number;
  isApproved: number;
  approvedBy?: number;
  createdBy?: number;
  createdAt: string;
}

interface ICDData {
  id: number;
  code: string;
  longDesc: string;
  shortDesc: string;
}

// Prescription type
interface Prescription {
  id: number;
  doctorNote?: string;
  createdAt: string;
  diagnosis: {
    diagnoses?: string[];
    diagnosisType: string;
    ids?: string[];
    icdData?: ICDData[];
  };
  url?: string;
  pathologyNote?: {
    tests?: string[];
  };
  radiologyNote?: {
    tests?: string[];
  };
  dietNote?: {
    ids?: string[];
    dietData?: { id: number; note: string }[];
  };
  exerciseNote?: {
    tests?: string[];
  };
  patientInstructions?: string;
  isReferred?: boolean;
  referredSpecialty?: string;
  referredTo?: string;
  referralNote?: string;
  followUpType?: string;
  followUp?: string;
  followUpFor?: string;
}

// Main Visit Response type
interface VisitResponse {
  visit: {
    id: number;
    datetime?: string;
    flowboardStatus?: string;
    flowboardTimestamp?: string;
    doctor: Doctor;
    patient: PatientDetails & { lastCompletedVisitOn: string };
    lifestyles: Lifestyle[];
    /**
     * These are the current complaints which are marked as directly linked to
     * the current visit.
     *
     * This is marked as readonly to avoid accidental mutations during
     * prescription creation.
     */
    readonly complaints: Complaint[];
    /**
     * This is the current medication which is indicated by the patient
     * to be taken for the visit. This is may conflict with the prescription
     * medication and a final decision regarding this will have to be made to
     * determine what should be shown to the doctor during prescription entry.
     *
     * TODO: Create an issue for feedback regarding this
     */
    medication: Medication[];
    familyHistory: FamilyHistory[];
    documents: Document[];
    allergies: Allergy[];
    prescription?: Prescription;
    /**
     * This is the last prescription which was prescribed in the previous visit
     * of the patient. This is only present when the current visit is not
     * completed.
     */
    readonly lastPrescription?: Prescription;
    /**
     * These are the current vitals which are marked as directly linked to the
     * current visit.
     *
     * This is marked as readonly to avoid accidental mutations during
     * prescription creation.
     */
    readonly vital?: Vital;
    isAvailable?: boolean;
  };
}

interface VisitSummaryResponse {
  visits: VisitSummary[];
}

interface VisitSummary {
  id: number;
  datetime: string;
  flowboardStatus: string;
  flowboardTimestamp: string;
  prescription: Prescription;
  documents?: Document[];
  doctor: Doctor;
  complaints: Complaint[];
}

interface PatientComplaintsResponse {
  complaints: Complaint[];
}

interface PatientVitalsResponse {
  vitals: { vital: Vital }[];
}

interface PatientDocumentsResponse {
  documents: Document[];
}

/**
 * Response type for medical complaints API
 * Contains a list of available medical complaints with translations
 */
interface MedicalComplaintsResponse {
  data: {
    id: number;
    /** Optional name in local language */
    name?: string;
    /** English name of the complaint */
    english: string;
  }[];
}

interface MedicalDiagnosis {
  id: number | string;
  code: string;
  formattedCode: string;
  shortDesc: string;
  longDesc: string;
}

type MedicalDiagnosisResponse = {
  data: MedicalDiagnosis[];
};

type Drug = {
  drug_name: string;
  id: string;
  is_temp: number;
  manufacturer: Record<string, string>;
};
type DrugResponse = {
  data: Drug[];
};

type SupportedAppVersionsResponse = {
  ios: {
    current: {
      version: string;
      build: number | string;
    };
    minSupported: {
      version: string;
      build: number | string;
    };
  };
  android: {
    current: {
      version: string;
      build: number;
    };
    minSupported: {
      version: string;
      build: number;
    };
  };
};

type PolicyNames = "tnc";
// | "termsOfService"
// | "privacyPolicy"
// | "dataPolicy"
// | "contentPolicy";
type RequiredPolicyVersionsResponse = {
  policies: Record<PolicyNames, number>;
};

type ValidateOtpResponse = {
  token: string;
  user_exists: boolean;
  // TODO: modify this to be a number type instead
  expires_at: string;
  user: {
    defaultLanguage: string | null;
    dob: string | null;
    email: string;
    gender: string | null;
    id: number;
    isApproved: number;
    isVerified: number;
    mobile: string;
    name: string;
    status: number;
    timezone: string;
    title: string;
    tncVersionAccepted: number;
    type: "Doctor";
  };
};

// Exercise type
interface Exercise {
  id: number;
  name: string;
  description: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  attachments: DocumentAttachment[];
}

type ExerciseResponse = {
  data: Exercise[];
};

// Diet Note type
interface DietNote {
  id: number;
  note: string;
  status: number;
  createdAt: string;
  updatedAt: string;
}

type DietResponse = {
  data: DietNote[];
};

// Pathology Test type
interface PathologyTest {
  id: number;
  testName: string;
}

// Radiology Test type
interface RadiologyTest {
  id: number;
  testName: string;
}

type TestingCodesResponse = {
  data: {
    pathology?: PathologyTest[];
    radiology?: RadiologyTest[];
  };
};

interface Qualification {
  value: string;
  label: string;
}

type QualificationResponse = {
  data: Qualification[];
};

interface DrugFrequency {
  id: number;
  /** eg. "BD" */
  acronym: string;
  /** Twice a Day */
  title: string;
}

interface DrugIntakePattern {
  id: number;
  /** eg. "PO" */
  acronym: string;
  /** By Mouth (Per Os) */
  title: string;
}

type DrugFrequencyResponse = DrugFrequency[];

type DrugIntakePatternResponse = DrugIntakePattern[];

type StartCallResponse = {
  message: string;
  provider: string;
  sessionId: string;
  token: string;
  status: "ongoing" | "started";
  patientName: string;
  patientPhoto?: string;
  apiKey: string;
  ringerTimerSeconds: number;
  streamWaitTimeSeconds: number;
};
