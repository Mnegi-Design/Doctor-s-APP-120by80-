// TODO: This is only temporary until the mock data is moved to the actual
// workflow files itself.
import { VisitSummaryData } from "workflows/Visit/components/VisitSummary";

export * as staticLists from "./static_lists";

/**
 * @deprecated
 */
export const familyHistory = [
  {
    id: "17811",
    type: "patient_family_history",
    attributes: {
      id: 17811,
      disease_name: "Diabetes",
      description: "",
      remark: null,
      is_approved: 1,
      relationship: {
        key: "father",
        value: "Father",
      },
    },
  },
  {
    id: "17812",
    type: "patient_family_history",
    attributes: {
      id: 17812,
      disease_name: "Heart Disease",
      description: "",
      remark: null,
      is_approved: 1,
      relationship: {
        key: "mother",
        value: "Mother",
      },
    },
  },
  {
    id: "17813",
    type: "patient_family_history",
    attributes: {
      id: 17813,
      disease_name: "Hypertension",
      description: "",
      remark: null,
      is_approved: 1,
      relationship: {
        key: "sibling",
        value: "Sibling",
      },
    },
  },
  {
    id: "17814",
    type: "patient_family_history",
    attributes: {
      id: 17814,
      disease_name: "",
      description: "",
      remark: null,
      is_approved: 1,
      relationship: {
        key: "spouse",
        value: "Spouse",
      },
    },
  },
];

export const lifeStyle = [
  {
    id: "16123",
    type: "patient_lifestyle",
    attributes: {
      id: 16123,
      quantity: "2",
      unit: "mL/day",
      start_date: null,
      end_date: null,
      remark: null,
      is_approved: 1,
      title: {
        key: "alcohol",
        value: "Alcohol",
      },
      current_status: { key: "never", value: "Current" },
      frequency: null,
    },
  },
  {
    id: "16124",
    type: "patient_lifestyle",
    attributes: {
      id: 16124,
      quantity: "",
      unit: "",
      start_date: null,
      end_date: null,
      remark: null,
      is_approved: 1,
      title: {
        key: "tobacco",
        value: "Tobacco",
      },
      current_status: { key: "never", value: "Never" },
      frequency: null,
    },
  },
  {
    id: "16125",
    type: "patient_lifestyle",
    attributes: {
      id: 16125,
      quantity: "8",
      unit: "hours",
      start_date: null,
      end_date: null,
      remark: null,
      is_approved: 1,
      title: {
        key: "sleep_pattern",
        value: "Sleep Pattern",
      },
      current_status: { key: "current", value: "Current" },
      frequency: {
        key: "daily",
        value: "Daily",
      },
    },
  },
];

export const documents = [
  {
    title: "Prescription",
    date: "2024-10-27T10:00:00+05:30",
    url: "",
  },
  {
    title: "Pathology Report",
    date: "2024-10-27T10:00:00+05:30",
    url: "",
  },
  {
    title: "Radiology Report",
    date: "2024-10-27T10:00:00+05:30",
    url: "",
  },
];

export const visitData = [
  {
    id: 21,
    notes:
      "Look into possibility of Anemia and Typhoid in case of no relief from medication.",
    visitDate: "2024-10-14T14:00:08+00:00",
    doctor: {
      name: "Dr. Mahir Sharma",
      specialization: "MD. Dermatologist",
      id: 321,
      doctorNotesShared: true,
    },
    diagnosis: ["Anaemia", "Systemic Lupus", "Tinea cruris"],
    provisionalDiagnosis: true,
    complaint: [
      {
        id: 1351,
        title: "Body ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1352,
        title: "Head ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1353,
        title: "Leg pain",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1354,
        title: "Back ache",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
    ],
    followUpStatus: "missed",
    documents: [
      {
        title: "Prescription",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Pathology Report",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Radiology Report",
        subtitle: "USG Lower Abdomen",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
    ],
  },
  {
    id: 22,
    notes:
      "Look into possibility of Anemia and Typhoid in case of no relief from medication.",
    visitDate: "2024-10-14T14:00:08+00:00",
    doctor: {
      name: "Dr. Mahir Sharma",
      specialization: "MD. Dermatologist",
      id: 321,
      doctorNotesShared: true,
    },
    diagnosis: ["Anaemia", "Systemic Lupus", "Tinea cruris"],
    provisionalDiagnosis: true,
    complaint: [
      {
        id: 1351,
        title: "Body ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1352,
        title: "Head ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1353,
        title: "Leg pain",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1354,
        title: "Back ache",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
    ],
    followUpStatus: "missed",
    documents: [
      {
        title: "Prescription",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Pathology Report",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Radiology Report",
        subtitle: "USG Lower Abdomen",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
    ],
  },
  {
    id: 23,
    notes:
      "Look into possibility of Anemia and Typhoid in case of no relief from medication.",
    visitDate: "2024-10-14T14:00:08+00:00",
    doctor: {
      name: "Dr. Mahir Sharma",
      specialization: "MD. Dermatologist",
      id: 321,
      doctorNotesShared: true,
    },
    diagnosis: ["Anaemia", "Systemic Lupus", "Tinea cruris"],
    provisionalDiagnosis: true,
    complaint: [
      {
        id: 1351,
        title: "Body ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1352,
        title: "Head ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1353,
        title: "Leg pain",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1354,
        title: "Back ache",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
    ],
    followUpStatus: "missed",
    documents: [
      {
        title: "Prescription",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Pathology Report",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Radiology Report",
        subtitle: "USG Lower Abdomen",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
    ],
  },
  {
    id: 24,
    notes:
      "Look into possibility of Anemia and Typhoid in case of no relief from medication.",
    visitDate: "2024-10-14T14:00:08+00:00",
    doctor: {
      name: "Dr. Mahir Sharma",
      specialization: "MD. Dermatologist",
      id: 321,
      doctorNotesShared: true,
    },
    diagnosis: ["Anaemia", "Systemic Lupus", "Tinea cruris"],
    provisionalDiagnosis: true,
    complaint: [
      {
        id: 1351,
        title: "Body ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1352,
        title: "Head ache",
        status: "active",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1353,
        title: "Leg pain",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
      {
        id: 1354,
        title: "Back ache",
        status: "resolved",
        reportedOn: "2024-10-14T14:00:08+00:00",
      },
    ],
    followUpStatus: "missed",
    documents: [
      {
        title: "Prescription",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Pathology Report",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
      {
        title: "Radiology Report",
        subtitle: "USG Lower Abdomen",
        date: "2024-10-27T10:00:00+05:30",
        url: "",
      },
    ],
  },
] satisfies VisitSummaryData[];

export const complaintData = [
  {
    id: "1",
    title: "Fever",
    duration: "3 days",
    status: "Active",
    progression: "Increasing",
    onset: "Acute",
    notes:
      "Long form text, including associated symptoms will be listed here in the form of sentences.",
    summary:
      "Last visit was 24 days ago, follow-up not completed 3 attachments were submitted",
    visits: 3,
  },
  {
    id: "2",
    title: "Weakness",
    duration: "2 days",
    status: "Active",
    progression: "status quo",
    onset: "Acute",
    notes: "",
    summary:
      "Last visit was 17 days ago, follow-up not completed 3 attachments were submitted",
    visits: 12,
  },
  {
    id: "3",
    title: "Body ache",
    duration: "3 1yr",
    status: "Active",
    progression: "",
    onset: "",
    notes: "",
    summary:
      "Last visit was 24 days ago, follow-up not completed 3 attachments were submitted",
    visits: 7,
  },
];

export const allergyData = [
  {
    id: 32,
    label: "Pollen",
    code: "abc-acywy",
    observationNote:
      "Lots of sneezing during spring and summer, and itchy eyes",
    status: "confirmed",
    doctorNote:
      "Patient has a history of pollen allergy verified through test reports",
  },
  {
    id: 37,
    label: "Lactose",
    code: "alc-alyxy",
    observationNote:
      "Patient complains of bloating and diarrhea after consuming milk",
    status: "suspected",
  },
  {
    id: 39,
    label: "Penicillin",
    code: "apc-apcly",
    observationNote:
      "Patient believes they have an allergy to penicillin, but no tests have been done",
    status: "suspected",
  },
] as const;

export const patientVital = {
  id: "10011",
  type: "patient_vital",
  attributes: {
    id: 10011,
    visit_id: 11391,
    weight_kg: { value: "45", unit: "kg" },
    weight_lbs: "99.21",
    height_cm: { value: "199", unit: "cm" },
    height_in: "78.35",
    bps: "60",
    bpd: "120",
    bp: {
      value: "160/100",
      unit: "mmHg",
      timeRecorded: "2024-03-14T12:37:20.866Z",
      outOfRange: true,
    },
    pulse: { value: "80", unit: "bpm" },
    respiration: { value: "19", unit: "bpm" },
    temperature_f: { value: "99", unit: "\u00B0F" },
    temperature_c: "37.22222222222222",
    oxygen_saturation: { value: "99", unit: "%O\u2082" },
    head_circumference_cm: "",
    head_circumference_in: "",
    waist_circumference_cm: "",
    waist_circumference_in: "",
    bmi: { value: "11.4", unit: "Underweight BMI" },
    bmi_status: "Underweight",
    other_notes: "",
    assessed_by: "medical_personnel",
    remark: null,
    is_approved: 1,
    created_at: "2024-03-14T12:37:20.866Z",
    updated_at: "2024-03-14T12:37:20.866Z",
    temp_location: {
      key: "oral",
      value: "Oral",
    },
    status: {
      key: 1,
      value: "Active",
    },
  },
};

export const medicalProblemData = [
  {
    id: 1,
    title: "Fiver",
    duration: "3",
    durationType: "days",
  },
  {
    id: 2,
    title: "Body ache",
    duration: "2",
    durationType: "days",
  },
  {
    id: 3,
    title: "Weakness",
    duration: "1",
    durationType: "month",
  },
];

export const medicationFrequency = [
  { value: "ALT", label: "ALT (Alternate Days)" },
  { value: "HS", label: "HS (At Bedtime)" },
  { value: "MDI", label: "MDI (Multi-Dose Inhaler)" },
  { value: "OD", label: "OD (Once a Day)" },
  // { value: "ODAC", label: "ODAC (Once a Day at Breakfast)" },
  // { value: "ODPC", label: "ODPC (Once a Day at Dinner)" },
  // { value: "ODHS", label: "ODHS (Once a Day at Bedtime)" },
  { value: "BD", label: "BD (Twice a Day)" },
  // { value: "BDAC", label: "BDAC (Twice a Day at Breakfast)" },
  { value: "TDS", label: "TDS (Thrice a Day)" },
  { value: "QID", label: "QID (Four Times a Day)" },
  { value: "STAT", label: "STAT (Immediately)" },
  { value: "QWEEK", label: "QWEEK (Once a Week)" },
];

export const intakeOptions = [
  { value: "BEFORE_MEAL", label: "Before Meal" },
  { value: "AFTER_MEAL", label: "After Meal" },
  { value: "WITH_MEAL", label: "With Meal" },
  { value: "EMPTY_STOMACH", label: "Empty Stomach" },
  { value: "ANYTIME", label: "Anytime" },
];

export const medicationDurationUnits = [
  { label: "days", value: "days" },
  { label: "weeks", value: "weeks" },
  { label: "months", value: "months" },
  { label: "long-term", value: "long-term" },
];

/**
 * TODO: This should be replaced with the actual state list from the backend
 */
export const dummyStateList = [
  {
    label: "Andaman and Nicobar Islands",
    value: "Andaman and Nicobar Islands",
  },
  { label: "Andhra Pradesh", value: "Andhra Pradesh" },
  { label: "Arunachal Pradesh", value: "Arunachal Pradesh" },
  { label: "Assam", value: "Assam" },
  { label: "Bihar", value: "Bihar" },
  { label: "Chandigarh", value: "Chandigarh" },
  { label: "Chhattisgarh", value: "Chhattisgarh" },
  {
    label: "Dadra, Nagar Haveli and Daman and Diu",
    value: "Dadra, Nagar Haveli and Daman and Diu",
  },
  { label: "Delhi (National Capital Territory)", value: "Delhi" },
  { label: "Goa", value: "Goa" },
  { label: "Gujarat", value: "Gujarat" },
  { label: "Haryana", value: "Haryana" },
  { label: "Himachal Pradesh", value: "Himachal Pradesh" },
  { label: "Jammu and Kashmir", value: "Jammu and Kashmir" },
  { label: "Jharkhand", value: "Jharkhand" },
  { label: "Karnataka", value: "Karnataka" },
  { label: "Kerala", value: "Kerala" },
  { label: "Ladakh", value: "Ladakh" },
  { label: "Lakshadweep", value: "Lakshadweep" },
  { label: "Madhya Pradesh", value: "Madhya Pradesh" },
  { label: "Maharashtra", value: "Maharashtra" },
  { label: "Manipur", value: "Manipur" },
  { label: "Meghalaya", value: "Meghalaya" },
  { label: "Mizoram", value: "Mizoram" },
  { label: "Nagaland", value: "Nagaland" },
  { label: "Odisha", value: "Odisha" },
  { label: "Punjab", value: "Punjab" },
  { label: "Puducherry", value: "Puducherry" },
  { label: "Rajasthan", value: "Rajasthan" },
  { label: "Sikkim", value: "Sikkim" },
  { label: "Tamil Nadu", value: "Tamil Nadu" },
  { label: "Telangana", value: "Telangana" },
  { label: "Tripura", value: "Tripura" },
  { label: "Uttar Pradesh", value: "Uttar Pradesh" },
  { label: "Uttarakhand", value: "Uttarakhand" },
  { label: "West Bengal", value: "West Bengal" },
];
