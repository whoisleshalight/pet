import { DocumentTemplate } from '../../components/common/DocumentTemplate'
import { CookieSettingsButton } from '../../features/cookieConsent/CookieSettingsButton'
import { privacyPolicy } from './documents/privacyPolicy'

export function PrivacyPolicyPage() {
  return (
    <DocumentTemplate
      document={privacyPolicy}
      actions={<CookieSettingsButton />}
    />
  )
}
