import { DocumentTemplate } from "../../components/common/DocumentTemplate/index";
import { termsOfService } from "./documents/termsOfService";

export function TermsOfServicePage() {
  return <DocumentTemplate document={termsOfService} />;
}
