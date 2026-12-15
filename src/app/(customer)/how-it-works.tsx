import { useLanguage } from '../../i18n';
import { HowItWorksScreen } from '../../screens/HowItWorksScreen';
import { goBack } from '../../utils/navigation';

export default function HowItWorksRoute() {
  useLanguage();
  return <HowItWorksScreen onBack={goBack} />;
}
