import { useLanguage } from '../../i18n';
import { EarningsScreen } from '../../screens/EarningsScreen';
import { useWorker } from '../../state/WorkerProvider';
import { goBack } from '../../utils/navigation';

export default function EarningsRoute() {
  useLanguage();
  const { earnings, setMonthlyGoal } = useWorker();
  return <EarningsScreen earnings={earnings} onSaveGoal={setMonthlyGoal} onBack={goBack} />;
}
