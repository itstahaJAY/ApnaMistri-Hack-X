import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { describeAvailability } from '../../data/schedule';
import { EditProfileScreen } from '../../screens/EditProfileScreen';
import { useAuth } from '../../state/AuthProvider';
import { useWorker } from '../../state/WorkerProvider';
import { goBack, openTab } from '../../utils/navigation';

export default function EditProfileRoute() {
  useLanguage();
  const { logout } = useAuth();
  const { profile, saveProfile, availability, newRequestCount } = useWorker();
  return (
    <EditProfileScreen
      profile={profile}
      availability={describeAvailability(availability)}
      onSave={saveProfile}
      onBack={goBack}
      onManageSchedule={() => router.navigate('/schedule')}
      onLogout={logout}
      requestCount={newRequestCount}
      onTabPress={openTab}
    />
  );
}
