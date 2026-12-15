import { HowItWorksScreen } from '../../screens/HowItWorksScreen';
import { goBack } from '../../utils/navigation';

export default function HowItWorksRoute() {
  return <HowItWorksScreen onBack={goBack} />;
}
