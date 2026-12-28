"use client";

import { useRouter } from "next/navigation";
import { Menu } from "@/shared/components/Menu";
import { clearDisplayName } from "@/shared/account/profile";
import { toast } from "@/shared/notification/toast";
import { useLogout } from "./api/useLogout";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  displayName: string;
  onOpen: () => void;
};

export function AccountMenu({ displayName, onOpen }: Props) {
  const router = useRouter();
  // Spread splits by code point, so a surrogate pair is not cut in half.
  const [initial = i18n("ja", "noName")] = [...displayName.trim()];

  const logOut = useLogout({
    onSuccess: async () => {
      try {
        await clearDisplayName();
      } catch {
        // The session is already gone, so the failure is reported without keeping the user on this screen.
        toast.error(i18n("ja", "clearNameFailed"));
      }
      router.push("/");
    },
    onFailure: () => toast.error(i18n("ja", "logOutFailed")),
  });

  return (
    <Menu
      label={i18n("ja", "account")}
      items={[{ label: i18n("ja", "logOut"), onSelect: logOut }]}
      triggerClassName={styles.trigger}
      onOpen={onOpen}
    >
      {initial}
    </Menu>
  );
}
