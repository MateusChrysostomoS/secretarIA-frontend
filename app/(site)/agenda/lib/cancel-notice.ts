// What to tell the clinic after a cancellation while WhatsApp is off (TASK-117).
// The hub reports how the patient was reached; only the Portal chat delivers today.
export function portalNoticeMessage(patientNotice: string | undefined): {
  msg: string;
  icon: "check" | "xCircle";
} {
  if (patientNotice === undefined) return { msg: "Consulta cancelada.", icon: "check" };
  if (patientNotice.startsWith("portal_chat")) {
    return { msg: "Consulta cancelada. O paciente foi avisado no chat da clínica.", icon: "check" };
  }
  return { msg: "Consulta cancelada. O paciente NÃO foi avisado.", icon: "xCircle" };
}
