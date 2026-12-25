import { Redirect, router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { SupportQueriesScreen } from '../../../screens/SupportQueriesScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { goBack } from '../../../utils/navigation';

/** 24/7 Support: the form at first, then the queries already raised. */
export default function SupportRoute() {
  useLanguage();
  const { supportQueries } = useCustomer();
  if (supportQueries.length === 0) return <Redirect href="/support/new" />;

  return (
    <SupportQueriesScreen
      queries={supportQueries}
      onBack={goBack}
      onOpenChat={(id) => router.navigate(`/support/${id}`)}
      onRaiseAnother={() => router.navigate('/support/new')}
    />
  );
}
