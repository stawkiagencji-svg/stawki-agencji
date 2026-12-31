import type { Metadata } from "next";
import { owner } from "@/lib/owner";

export const metadata: Metadata = { title: "Polityka prywatności" };

export default function PrivacyPage() {
  return (
    <article className="prose">
      <h1>Polityka prywatności</h1>
      <p className="note">Obowiązuje od 15 stycznia 2027 r. Poprzednia wersja obowiązywała od 29 grudnia 2026 r.</p>

      <h2>Administrator danych</h2>
      <p>
        Administratorem danych osobowych jest {owner.name}, {owner.address}. Kontakt w sprawach danych osobowych:{" "}
        {owner.email}.
      </p>

      <h2>Jakie dane przetwarzamy</h2>
      <p>
        Przeglądanie serwisu nie wymaga rejestracji i nie zbiera danych osobowych użytkowników przeglądających oferty. Nie używamy
        narzędzi reklamowych. Do liczenia odwiedzin używamy wyłącznie anonimowej statystyki opisanej poniżej. Dane
        osobowe przetwarzamy tylko w sytuacjach opisanych poniżej.
      </p>
      <ul>
        <li>
          <b>Logi serwera.</b> Dostawca hostingu automatycznie zapisuje techniczne dane o połączeniach (adres IP, czas,
          rodzaj przeglądarki) w celu zapewnienia bezpieczeństwa i działania serwisu. Podstawa: prawnie uzasadniony
          interes administratora (art. 6 ust. 1 lit. f RODO). Logi są przechowywane przez okres ustalony przez dostawcę
          hostingu, zwykle nie dłużej niż 30 dni.
        </li>
        <li>
          <b>Statystyka odwiedzin.</b> Korzystamy z Vercel Web Analytics, żeby wiedzieć, ile osób odwiedza serwis,
          które strony oglądają i skąd trafiają (np. z Facebooka lub Instagrama). Narzędzie nie używa plików cookie
          i nie zapisuje niczego na Twoim urządzeniu. Wizyty są liczone w formie zbiorczej, bez tworzenia profilu
          użytkownika; adres IP służy tylko do chwilowego rozróżnienia odwiedzin i nie jest przechowywany. Podstawa:
          prawnie uzasadniony interes administratora, czyli poznanie zasięgu serwisu (art. 6 ust. 1 lit. f RODO).
        </li>
        <li>
          <b>Formularz „Zgłoś agencję”.</b> Przetwarzamy informację, kim jesteś (np. opiekunka, pracownik agencji),
          treść zgłoszenia oraz – jeśli go podasz – adres e-mail. Treść zgłoszenia służy do sprawdzenia i opublikowania
          informacji o agencji (prawnie uzasadniony interes, art. 6 ust. 1 lit. f RODO). Adres e-mail wykorzystujemy
          wyłącznie do kontaktu w sprawie zgłoszenia, na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO), którą
          możesz w każdej chwili wycofać. E-mail usuwamy po zakończeniu weryfikacji, najpóźniej po 12 miesiącach.
          Dane zgłaszającego nigdy nie są publikowane.
        </li>
        <li>
          <b>Lista opiekunek.</b> Jeśli zapiszesz się na listę na stronie „Lista opiekunek”, przetwarzamy Twoje imię,
          telefon lub e-mail oraz – jeśli je podasz – poziom niemieckiego, doświadczenie, termin wyjazdu i uwagi.
          Używamy ich wyłącznie, żeby poinformować Cię o uruchomieniu profili opiekunek. Podstawa: Twoja zgoda
          (art. 6 ust. 1 lit. a RODO), którą możesz w każdej chwili wycofać, pisząc na {owner.email}. Nie przekazujemy
          tych danych agencjom bez Twojej osobnej zgody. Dane usuwamy po wycofaniu zgody, a najpóźniej po 12 miesiącach od zapisu.
        </li>
        <li>
          <b>Profil opiekunki</b> (od uruchomienia profili w serwisie). Jeśli założysz profil, przetwarzamy Twoje imię, telefon, e-mail,
          poziom niemieckiego, doświadczenie, termin wyjazdu, informację o prawie jazdy oraz – jeśli je dodasz – opis i CV.
          Publicznie pokazujemy tylko skrót: numer profilu, niemiecki, doświadczenie, termin i prawo jazdy. Imię, telefon, e-mail, opis
          i CV udostępniamy wyłącznie agencji, na którą zgodzisz się osobno po jej prośbie. Podstawa: Twoja zgoda
          (art. 6 ust. 1 lit. a RODO). Możesz ją wycofać w każdej chwili w zakładce „Mój profil”: dla jednej agencji albo usuwając
          cały profil. Wycofanie nie wpływa na zgodność z prawem wcześniejszego udostępnienia. Agencja, która otrzymała dane, jest ich osobnym
          administratorem; o wycofaniu zgody zawiadamiamy ją e-mailem. Profil bez potwierdzenia usuwamy po 7 dniach, a profil nieaktualizowany
          po 12 miesiącach. Podanie danych jest dobrowolne. Nie wpisuj informacji o zdrowiu ani numeru PESEL.
        </li>
        <li>
          <b>Panel agencji.</b> Przetwarzamy e-mail agencji, na który wysyłamy link do panelu, oraz historię jej próśb o kontakt. Podstawa:
          wykonanie umowy i prawnie uzasadniony interes (art. 6 ust. 1 lit. b i f RODO). Dane usuwamy po odebraniu dostępu lub usunięciu agencji
          z serwisu, a prośby także razem z profilem opiekunki.
        </li>
        <li>
          <b>Zamówienie pakietu dla agencji.</b> Przetwarzamy dane podane w formularzu na stronie „Cennik”: nazwę agencji
          i firmy, NIP, adres, imię i nazwisko, e-mail i telefon osoby do kontaktu oraz uwagi. Służą do zawarcia i
          wykonania umowy (art. 6 ust. 1 lit. b RODO) oraz rozliczeń wymaganych przepisami (art. 6 ust. 1 lit. c RODO).
          Przechowujemy je przez czas trwania umowy, a dane rozliczeniowe przez okres wymagany przepisami podatkowymi.
        </li>
        <li>
          <b>Opinie o agencjach.</b> Przetwarzamy ocenę, treść opinii, podpis i okres współpracy, jeśli je podasz.
          Publikujemy je przy agencji. Podstawa: prawnie uzasadniony interes, czyli informowanie innych opiekunek
          o warunkach pracy (art. 6 ust. 1 lit. f RODO). Opinię przechowujemy, dopóki agencja jest w serwisie albo do
          czasu Twojej prośby o usunięcie. Nie wpisuj w opinii danych, po których można Cię rozpoznać, jeśli tego nie chcesz.
        </li>
        <li>
          <b>Ochrona przed spamem.</b> Przy wysyłce formularza, opinii lub zapisu na listę zapisujemy zaszyfrowany skrót adresu IP (nie sam
          adres), żeby ograniczyć liczbę zgłoszeń i opinii z jednego urządzenia. Skrót usuwamy po 30 dniach. Podstawa: prawnie
          uzasadniony interes (art. 6 ust. 1 lit. f RODO).
        </li>
        <li>
          <b>Korespondencja.</b> Jeśli napiszesz do nas e-mail, przetwarzamy Twój adres i treść wiadomości, żeby
          odpowiedzieć. Podstawa: prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO). Przechowujemy korespondencję
          do 2 lat od zakończenia sprawy.
        </li>
        <li>
          <b>Aplikowanie do agencji.</b> Przycisk „Aplikuj na stronie agencji” otwiera stronę agencji. Dane wpisane
          w jej formularzu otrzymuje wyłącznie agencja, która jest ich administratorem. My ich nie widzimy. Liczymy tylko,
          ile razy kliknięto przycisk przy danej agencji lub danym zleceniu w danym miesiącu (sama liczba, bez danych osobowych i adresu IP).
          Tak samo liczymy wyświetlenia i kliknięcia banerów reklamowych agencji. Banery nie używają plików cookie ani śledzenia
          i są serwowane z naszego serwera.
        </li>
        <li>
          <b>Dodawanie zleceń przez agencje.</b> Formularz „Dodaj zlecenie” wymaga adresu e-mail agencji. Używamy go wyłącznie
          do kontaktu w sprawie zlecenia i nie publikujemy go. Podstawa: zgoda (art. 6 ust. 1 lit. a RODO) oraz prawnie
          uzasadniony interes (art. 6 ust. 1 lit. f RODO). Adres przechowujemy do usunięcia zlecenia, najdłużej 2 lata.
          Dane kontaktowe do rekrutacji, które agencja sama wpisze w treści zlecenia, są publiczne.
        </li>
        <li>
          <b>Dane agencji.</b> Przy ofertach prezentujemy publicznie dostępne informacje o agencjach (nazwa, strona
          www, warunki ofert). Są to dane firm, a nie osób prywatnych.
        </li>
      </ul>

      <h2>Pamięć przeglądarki i pliki cookie</h2>
      <p>
        Serwis zapisuje w pamięci Twojej przeglądarki (localStorage) wybrane filtry, żeby przywrócić je przy następnej
        wizycie. Te dane zostają na Twoim urządzeniu i nie są wysyłane na serwer. Możesz je usunąć, czyszcząc dane
        strony w przeglądarce. Nie używamy plików cookie do reklam ani statystyki. Techniczne pliki cookie służą wyłącznie do
        zalogowania: opiekunki do jej profilu i agencji do jej panelu (30 dni) oraz administratora (8 godzin).
      </p>

      <h2>Odbiorcy danych</h2>
      <p>
        Dane techniczne przetwarza dostawca hostingu (Vercel Inc.) oraz dostawca bazy danych (Neon). Wiadomości e-mail wysyłamy przez Gmail (Google). Mogą one przetwarzać
        dane poza Europejskim Obszarem Gospodarczym, w tym w USA, na podstawie decyzji Komisji Europejskiej w sprawie
        Ramowego porozumienia w zakresie ochrony danych UE–USA lub standardowych klauzul umownych.
      </p>

      <h2>Twoje prawa</h2>
      <p>
        Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz
        wniesienia sprzeciwu. Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2,
        00-193 Warszawa). Aby skorzystać z praw, napisz na {owner.email}.
      </p>

      <h2>Aplikacja na Androida</h2>
      <p>
        Aplikacja w Google Play wyświetla ten sam serwis i podlega tej samej polityce prywatności. Nie prosi o żadne
        uprawnienia w telefonie i nie zbiera innych danych niż opisane powyżej.
      </p>

      <h2>Zmiany</h2>
      <p>O zmianach polityki prywatności informujemy na tej stronie, podając datę obowiązywania.</p>
    </article>
  );
}
