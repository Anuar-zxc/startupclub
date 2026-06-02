export type UniversityConfig = {
  slug: string;
  name: string;
  domains: readonly string[];
  hostnames: readonly string[];
  accent: string;
};

export const universities: readonly UniversityConfig[] = [
  {
    slug: "sdu",
    name: "SDU University",
    domains: ["sdu.edu.kz", "stu.sdu.edu.kz"],
    hostnames: ["sdu.startupclub.app", "localhost"],
    accent: "#1D4ED8",
  },
] as const;

export const defaultUniversity = universities[0];

export function getUniversityByEmail(email: string): UniversityConfig | null {
  const domain = email.toLowerCase().split("@")[1];
  if (!domain) {
    return null;
  }

  return universities.find((university) => university.domains.includes(domain)) ?? null;
}

export function getUniversityByHost(host: string | null): UniversityConfig {
  if (!host) {
    return defaultUniversity;
  }

  const hostname = host.split(":")[0]?.toLowerCase() ?? "";
  const subdomain = hostname.split(".")[0];

  return (
    universities.find((university) => university.hostnames.includes(hostname) || university.slug === subdomain) ??
    defaultUniversity
  );
}
