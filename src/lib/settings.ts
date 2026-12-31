import { isAdmin } from "./auth";
import { pool } from "./db";

/** Czy profile opiekunek są uruchomione publicznie (przełącznik w panelu). */
export async function profilesEnabled(): Promise<boolean> {
  const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'profiles'");
  return rows[0]?.value === "on";
}

/** Przed uruchomieniem strony profili widzi tylko zalogowana właścicielka. */
export const profilesOpen = async () => (await profilesEnabled()) || (await isAdmin());

export async function setProfilesEnabled(on: boolean): Promise<void> {
  await pool.query(
    "INSERT INTO settings (key, value) VALUES ('profiles', $1) ON CONFLICT (key) DO UPDATE SET value = $1", [on ? "on" : "off"],
  );
}
