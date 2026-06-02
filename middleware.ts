import { NextResponse, type NextRequest } from "next/server";
import { getUniversityByHost } from "@/config/universities";

export default function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const university = getUniversityByHost(request.headers.get("host"));
  response.headers.set("x-university-slug", university.slug);
  response.headers.set("x-locale-ready", "ru,kz,en");
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
