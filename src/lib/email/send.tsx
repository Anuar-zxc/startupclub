import { Resend } from "resend";
import {
  FeedbackReadyEmail,
  MeetingScheduledEmail,
  OtpEmail,
  StartupInvestedEmail,
  StartupReceivedEmail,
  StartupRejectedEmail,
} from "@/components/email/templates";
import { appUrl, env } from "@/lib/env";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;
const from = env.EMAIL_FROM ?? "SDU Startup Club <onboarding@resend.dev>";

async function sendEmail({ to, subject, react }: { to: string; subject: string; react: React.ReactElement }) {
  if (!resend) {
    throw new Error("Email service is not configured");
  }

  const result = await resend.emails.send({ from, to, subject, react });
  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data;
}

export function sendOtpEmail(to: string, code: string) {
  return sendEmail({ to, subject: "Ваш код входа в SDU Startup Club", react: <OtpEmail code={code} /> });
}

export function sendStartupReceivedEmail(to: string, startupName: string) {
  return sendEmail({
    to,
    subject: `Получили вашу заявку «${startupName}»`,
    react: <StartupReceivedEmail startupName={startupName} actionUrl={`${appUrl}/dashboard`} />,
  });
}

export function sendFeedbackReadyEmail(to: string, startupName: string) {
  return sendEmail({
    to,
    subject: "Команда SDU SC оставила фидбек",
    react: <FeedbackReadyEmail startupName={startupName} actionUrl={`${appUrl}/dashboard`} />,
  });
}

export function sendMeetingScheduledEmail(to: string, startupName: string, message: string) {
  return sendEmail({
    to,
    subject: "Вас приглашают на встречу",
    react: <MeetingScheduledEmail startupName={startupName} message={message} actionUrl={`${appUrl}/dashboard`} />,
  });
}

export function sendStartupRejectedEmail(to: string, startupName: string, message?: string) {
  return sendEmail({
    to,
    subject: `Решение по заявке «${startupName}»`,
    react: <StartupRejectedEmail startupName={startupName} message={message} />,
  });
}

export function sendStartupInvestedEmail(to: string, startupName: string) {
  return sendEmail({
    to,
    subject: `Стартап «${startupName}» принят`,
    react: <StartupInvestedEmail startupName={startupName} actionUrl={`${appUrl}/dashboard`} />,
  });
}
