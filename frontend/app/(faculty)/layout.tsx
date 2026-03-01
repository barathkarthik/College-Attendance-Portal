export const dynamic = "force-dynamic";

import FacultyLayoutClient from "./FacultyLayoutClient";

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <FacultyLayoutClient>{children}</FacultyLayoutClient>;
}
