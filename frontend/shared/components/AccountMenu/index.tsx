"use client";

import { useRouter } from "next/navigation";
import { Menu } from "@/shared/components/Menu";
import { toast } from "@/shared/notification/toast";
import { useCurrentUser } from "./api/useCurrentUser";
import { useLogout } from "./api/useLogout";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  onOpen: () => void;
};

export function AccountMenu({ onOpen }: Props) {
  const router = useRouter();
  const { initial } = useCurrentUser();

  const logOut = useLogout({
    onSuccess: () => router.push("/"),
    onFailure: () => toast.error(i18n("common.accountMenu.logOutFailed", "ja")),
  });

  return (
    <Menu
      label={i18n("common.accountMenu.account", "ja")}
      items={[{ label: i18n("common.accountMenu.logOut", "ja"), onSelect: logOut }]}
      triggerClassName={styles.trigger}
      onOpen={onOpen}
    >
      {initial}
    </Menu>
  );
}
