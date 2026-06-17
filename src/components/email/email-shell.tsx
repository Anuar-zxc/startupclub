import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";

type EmailShellProps = {
  preview: string;
  title: string;
  children: ReactNode;
};

export function EmailShell({ preview, title, children }: EmailShellProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={eyebrow}>SDU Startup Club</Section>
          <Heading style={heading}>{title}</Heading>
          {children}
          <Hr style={hr} />
          <Text style={footnote}>Инклюзивная платформа для студенческих стартапов SDU University.</Text>
        </Container>
      </Body>
    </Html>
  );
}

export const paragraph = {
  color: "#6B6B65",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', sans-serif",
  fontSize: "16px",
  lineHeight: "26px",
} satisfies React.CSSProperties;

const body = {
  backgroundColor: "#FAFAF8",
  margin: 0,
  padding: "40px 16px",
} satisfies React.CSSProperties;

const container = {
  backgroundColor: "#F3F2EE",
  border: "1px solid rgba(26,26,24,0.08)",
  borderRadius: "10px",
  boxShadow: "0 18px 60px rgba(26,26,24,0.08)",
  padding: "36px",
} satisfies React.CSSProperties;

const eyebrow = {
  color: "#A8A89E",
  fontFamily: "'SF Mono', ui-monospace, Menlo, Consolas, monospace",
  fontSize: "11px",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
} satisfies React.CSSProperties;

const heading = {
  color: "#1A1A18",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', sans-serif",
  fontSize: "38px",
  fontWeight: 700,
  lineHeight: "42px",
  margin: "14px 0 20px",
} satisfies React.CSSProperties;

const hr = {
  borderColor: "rgba(26,26,24,0.08)",
  margin: "28px 0 18px",
} satisfies React.CSSProperties;

const footnote = {
  color: "#A8A89E",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display', sans-serif",
  fontSize: "13px",
  lineHeight: "20px",
} satisfies React.CSSProperties;
