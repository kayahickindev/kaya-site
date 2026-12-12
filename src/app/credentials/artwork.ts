import type { StaticImageData } from "next/image";
import dhsTrustedTester from "./artwork/dhs-trusted-tester.webp";
import microsoftSecureAi from "./artwork/microsoft-secure-ai.webp";
import microsoftCloudSecurityMonitoring from "./artwork/microsoft-cloud-security-monitoring.webp";
import fortinetNse1 from "./artwork/fortinet-nse-1.webp";
import fortinetNse2 from "./artwork/fortinet-nse-2.webp";
import fortinetNse3 from "./artwork/fortinet-nse-3.webp";
import qualysVmdr from "./artwork/qualys-vmdr.webp";
import ciscoEthicalHacker from "./artwork/cisco-ethical-hacker.webp";
import ferpaColleges from "./artwork/ferpa-colleges.webp";
import ferpaDataSharing from "./artwork/ferpa-data-sharing.webp";
import ferpaLocalAgencies from "./artwork/ferpa-local-agencies.webp";
import developingSecureSoftware from "./artwork/developing-secure-software.webp";
import accessibilityBusinessCase from "./artwork/accessibility-business-case.webp";
import socialMediaSimternship from "./artwork/social-media-simternship.webp";
import learningExcel from "./artwork/learning-excel.webp";
import excelFormulas from "./artwork/excel-formulas.webp";

export const artwork: Record<string, StaticImageData> = {
  "dhs-trusted-tester": dhsTrustedTester,
  "microsoft-secure-ai": microsoftSecureAi,
  "microsoft-cloud-security-monitoring": microsoftCloudSecurityMonitoring,
  "fortinet-nse-1": fortinetNse1,
  "fortinet-nse-2": fortinetNse2,
  "fortinet-nse-3": fortinetNse3,
  "qualys-vmdr": qualysVmdr,
  "cisco-ethical-hacker": ciscoEthicalHacker,
  "ferpa-colleges": ferpaColleges,
  "ferpa-data-sharing": ferpaDataSharing,
  "ferpa-local-agencies": ferpaLocalAgencies,
  "developing-secure-software": developingSecureSoftware,
  "accessibility-business-case": accessibilityBusinessCase,
  "social-media-simternship": socialMediaSimternship,
  "learning-excel": learningExcel,
  "excel-formulas": excelFormulas,
};
