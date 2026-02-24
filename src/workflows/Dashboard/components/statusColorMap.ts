import { type AppointmentCurrentStatus } from "data/api";

export const statusColorMap = {
  "Details being recorded": "#4287f5",
  "Submitted and waiting for review": "#9b59b6",
  "Corrections awaited": "#f39c12",
  "Waiting for doctor": "#2980b9",
  "Doctor review": "#3498db",
  "Consultation ongoing": "#2ecc71",
  "Prescription being prepared": "#1abc9c",
  "Checked out": "#7f8c8d",
  "Patient stepped out": "#e67e22",
  Cancelled: "#e74c3c",
  "Waiting for mso": "#5D3FD3",
} satisfies Record<AppointmentCurrentStatus, string>;
