import { AccountScreen } from '@/components/Account';
import { useMode } from '@/data/mode';

import { antrenorLinks } from './_layout';

export default function Hesap() {
  const [mode] = useMode();
  return <AccountScreen links={antrenorLinks(mode)} />;
}
