"use client";

import { useRouter } from "next/navigation";
import { Menu } from "@/shared/components/Menu";
import { clearDisplayName } from "@/shared/account/profile";
import { toast } from "@/shared/notification/toast";
import { useLogout } from "./api/useLogout";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  displayName: string;
  onOpen: () => void;
};

export function AccountMenu({ displayName, onOpen }: Props) {
  const router = useRouter();
  // Spread splits by code point, so a surrogate pair is not cut in half.
  const [initial = t.noName] = [...displayName.trim()];

  const logOut = useLogout({
    onSuccess: async () => {
      try {
        await clearDisplayName();
      } catch {
        // The session is already gone, so the failure is reported without keeping the user on this screen.
        toast.error(t.clearNameFailed);
      }
      router.push("/");
    },
    onFailure: () => toast.error(t.logOutFailed),
  });

  return (
    <Menu
      label={t.account}
      items={[{ label: t.logOut, onSelect: logOut }]}
      triggerClassName={styles.trigger}
      onOpen={onOpen}
    >
      {initial}
    </Menu>
  );
}
