import { Button, Text } from "@react-email/components";
import { EmailShell, paragraph } from "@/components/email/email-shell";

type StartupEmailProps = {
  startupName: string;
  message?: string;
  actionUrl?: string;
};

export function OtpEmail({ code }: { code: string }) {
  return (
    <EmailShell preview={`Ваш код входа: ${code}`} title="Ваш код для входа">
      <Text style={paragraph}>Введите этот код на странице авторизации. Он действует 10 минут.</Text>
      <Text style={codeStyle}>{code.split("").join(" ")}</Text>
      <Text style={paragraph}>Если вы не запрашивали код, просто проигнорируйте письмо.</Text>
    </EmailShell>
  );
}

export function StartupReceivedEmail({ startupName, actionUrl }: StartupEmailProps) {
  return (
    <EmailShell preview={`Получили вашу заявку ${startupName}`} title={`Получили «${startupName}»`}>
      <Text style={paragraph}>Команда клуба проверит идею и вернется с понятным следующим шагом.</Text>
      {actionUrl ? <Button style={button} href={actionUrl}>Открыть кабинет</Button> : null}
    </EmailShell>
  );
}

export function FeedbackReadyEmail({ startupName, actionUrl }: StartupEmailProps) {
  return (
    <EmailShell preview="Команда SDU SC оставила фидбек" title="Фидбек готов">
      <Text style={paragraph}>Мы оставили фидбек по заявке «{startupName}». Он уже доступен в личном кабинете.</Text>
      {actionUrl ? <Button style={button} href={actionUrl}>Посмотреть фидбек</Button> : null}
    </EmailShell>
  );
}

export function MeetingScheduledEmail({ startupName, message, actionUrl }: StartupEmailProps) {
  return (
    <EmailShell preview="Вас приглашают на встречу" title="Встреча назначена">
      <Text style={paragraph}>По стартапу «{startupName}» назначена встреча.</Text>
      {message ? <Text style={paragraph}>{message}</Text> : null}
      {actionUrl ? <Button style={button} href={actionUrl}>Открыть детали</Button> : null}
    </EmailShell>
  );
}

export function StartupRejectedEmail({ startupName, message }: StartupEmailProps) {
  return (
    <EmailShell preview={`Решение по заявке ${startupName}`} title="Спасибо за заявку">
      <Text style={paragraph}>
        Сейчас мы не готовы взять «{startupName}» в программу. Это не финальная оценка идеи: используйте фидбек,
        сузьте проблему и возвращайтесь с новой версией.
      </Text>
      {message ? <Text style={paragraph}>{message}</Text> : null}
    </EmailShell>
  );
}

export function StartupInvestedEmail({ startupName, actionUrl }: StartupEmailProps) {
  return (
    <EmailShell preview={`Стартап ${startupName} принят`} title="Поздравляем!">
      <Text style={paragraph}>Стартап «{startupName}» принят в программу. Дальше поможем собрать дорожную карту.</Text>
      {actionUrl ? <Button style={button} href={actionUrl}>Открыть кабинет</Button> : null}
    </EmailShell>
  );
}

const codeStyle = {
  color: "#1A1A18",
  fontFamily: "'SF Mono', ui-monospace, Menlo, Consolas, monospace",
  fontSize: "42px",
  letterSpacing: "0.14em",
  lineHeight: "50px",
  margin: "24px 0",
} satisfies React.CSSProperties;

const button = {
  backgroundColor: "#1D4ED8",
  borderRadius: "8px",
  color: "#FFFFFF",
  display: "inline-block",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', sans-serif",
  fontSize: "15px",
  padding: "12px 18px",
  textDecoration: "none",
} satisfies React.CSSProperties;
