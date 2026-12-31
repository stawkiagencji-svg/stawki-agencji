import nodemailer from "nodemailer";

// Powiadomienia e-mail o nowych zamówieniach i zgłoszeniach agencji.
// Wysyłka przez Gmail: NOTIFY_GMAIL_USER (adres Gmail) i NOTIFY_GMAIL_APP_PASSWORD (hasło aplikacji Google).
// NOTIFY_TO – dokąd wysyłać (domyślnie ten sam adres). Bez tych zmiennych powiadomienia są wyłączone.
const user = process.env.NOTIFY_GMAIL_USER ?? "";
const pass = (process.env.NOTIFY_GMAIL_APP_PASSWORD ?? "").replace(/\s/g, "");
const to = process.env.NOTIFY_TO || user;

const transport = user && pass
  ? nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000,
  })
  : null;

export const mailEnabled = transport !== null;

/** Wysyła wiadomość do opiekunki albo agencji. Zwraca false, gdy się nie udało (nie rzuca błędu). */
export async function sendMail(recipient: string, subject: string, text: string): Promise<boolean> {
  if (!transport) return false;
  try {
    await transport.sendMail({
      from: `Stawki Agencji <${user}>`, to: { name: "", address: recipient }, subject,
      text: `${text}\n\nStawki Agencji\nhttps://stawkiagencji.pl`,
    });
    return true;
  } catch (e) {
    console.error("Nie udało się wysłać wiadomości:", (e as Error).message);
    return false;
  }
}

/** Wysyła powiadomienie. Nigdy nie rzuca błędu: zamówienie jest już zapisane w bazie, mail to tylko dodatek. */
export async function notify(subject: string, lines: [string, string | undefined][], replyTo?: string): Promise<void> {
  if (!transport) return;
  const text = lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")
    + "\n\nSzczegóły i zmiana statusu: https://stawkiagencji.pl/admin";
  try {
    await transport.sendMail({ from: `Stawki Agencji <${user}>`, to, subject, text, replyTo: replyTo || undefined });
  } catch (e) {
    console.error("Nie udało się wysłać powiadomienia:", (e as Error).message);
  }
}
