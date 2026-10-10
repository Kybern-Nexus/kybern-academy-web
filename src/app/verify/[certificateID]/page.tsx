import type { Metadata } from "next";
import { CertificateVerification } from "@/components/academy/certificate-verification";

export const metadata: Metadata = {
  title: "Certificate verification",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ certificateID: string }>;
}) {
  const { certificateID } = await params;
  return <CertificateVerification id={certificateID} />;
}
