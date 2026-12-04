import { useTranslation } from "react-i18next";
import { Icon } from "@/ui/Icon";
import { useInstallPrompt } from "./use-install-prompt";
import styles from "./InstallBanner.module.css";

/**
 * The install offer: a small card over the page when the browser says the guide can be installed
 * (Chromium), or when it is an iPhone/iPad where the browser keeps that option in the Share menu.
 * Until the browser fires its prompt, the card explains where the install option lives.
 */
export function InstallBanner() {
  const { t } = useTranslation();
  const { visible, canInstall, ios, install, dismiss } = useInstallPrompt();
  if (!visible) return null;

  const hint = canInstall ? t("install.text") : ios ? t("install.ios") : t("install.manual");

  return (
    <div className={styles.banner} role="region" aria-label={t("install.title")}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="download" size={20} />
      </span>
      <p className={styles.text}>
        <strong>{t("install.title")}</strong>
        <span>{hint}</span>
      </p>
      <div className={styles.actions}>
        {canInstall ? (
          <button type="button" className={styles.primary} onClick={() => void install()}>
            {t("install.action")}
          </button>
        ) : null}
        <button type="button" className={styles.secondary} onClick={dismiss}>
          {t("install.later")}
        </button>
      </div>
    </div>
  );
}
