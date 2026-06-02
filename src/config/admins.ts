export const adminEmails = ["alimzhananuar69@gmail.com"] as const;

export function isAdminEmail(email: string) {
  const normalizedEmail = email.toLowerCase().trim();
  return adminEmails.some((adminEmail) => adminEmail === normalizedEmail);
}
