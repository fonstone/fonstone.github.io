import type { Metadata } from "next";
import CourseHubPage from "@/components/course/CourseHubPage";
import { hubSeo } from "@/lib/constants/courses";

export const metadata: Metadata = hubSeo("computer-systems");

export default function ComputerSystemsHubPage() {
  return <CourseHubPage slug="computer-systems" />;
}
