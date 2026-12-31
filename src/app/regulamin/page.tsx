import type { Metadata } from "next";
import { owner } from "@/lib/owner";

export const metadata: Metadata = { title: "Regulamin" };

export default function TermsPage() {
  return (
    <article className="prose">
      <h1>Regulamin serwisu</h1>
      <p className="note">Obowiązuje od 15 stycznia 2027 r. Poprzednia wersja obowiązywała od 18 grudnia 2026 r.</p>

      <h2>§ 1. Usługodawca</h2>
      <p>
        Serwis „Stawki Agencji” dostępny pod adresem {owner.siteUrl} oraz w aplikacji na Androida prowadzi{" "}
        {owner.name}, {owner.address}, e-mail: {owner.email} (dalej: Usługodawca).
      </p>

      <h2>§ 2. Czym jest serwis</h2>
      <ol>
        <li>Serwis prezentuje informacje o ofertach agencji delegujących opiekunów osób starszych do pracy w Niemczech: formie umowy, orientacyjnym wynagrodzeniu, długości turnusu i innych warunkach.</li>
        <li>Informacje pochodzą z publicznych ogłoszeń agencji, od samych agencji oraz od użytkowników. Przy każdej ofercie podajemy datę weryfikacji i, jeśli to możliwe, źródło.</li>
        <li>Dane mają charakter informacyjny. Nie są ofertą pracy ani ofertą w rozumieniu Kodeksu cywilnego. Usługodawca nie jest agencją pośrednictwa pracy i nie zawiera umów w imieniu agencji.</li>
        <li>Korzystanie z serwisu przez opiekunki i opiekunów jest bezpłatne. Przeglądanie nie wymaga rejestracji.</li>
        <li>W zakładce „Zlecenia” agencje publikują opisy konkretnych zleceń. Treść zlecenia, w tym stawkę i warunki, podaje agencja i to ona za nią odpowiada. Usługodawca sprawdza zlecenia przed publikacją, ale nie gwarantuje, że zlecenie jest nadal dostępne.</li>
        <li>Przycisk „Aplikuj na stronie agencji” prowadzi do formularza na stronie agencji. Dane wpisane w tym formularzu trafiają bezpośrednio do agencji, na jej zasadach. Usługodawca ich nie otrzymuje.</li>
        <li>Po uruchomieniu profili pełnoletnia opiekunka lub opiekun może założyć bezpłatny profil. Publicznie widoczny jest tylko skrót bez imienia i kontaktu. Agencja z płatnym pakietem może poprosić o kontakt, a imię, telefon, e-mail, opis i CV zobaczy dopiero po zgodzie właścicielki lub właściciela profilu. Zgodę można cofnąć, a profil ukryć lub usunąć w każdej chwili w zakładce „Mój profil”.</li>
        <li>Profil zawiera prawdziwe dane osoby, która go zakłada. Usługodawca może zablokować profil fałszywy, cudzy albo naruszający prawo. Usługodawca nie wybiera kandydatów dla agencji, nie kieruje ich do pracy i nie gwarantuje otrzymania propozycji.</li>
      </ol>

      <h2>§ 3. Wymagania techniczne</h2>
      <p>Do korzystania z serwisu wystarczy urządzenie z dostępem do internetu i aktualną przeglądarką internetową albo aplikacja na Androida.</p>

      <h2>§ 4. Zasady korzystania</h2>
      <ol>
        <li>Zabronione jest dostarczanie treści bezprawnych oraz działania utrudniające działanie serwisu.</li>
        <li>Przed podjęciem pracy użytkownik powinien potwierdzić warunki bezpośrednio u agencji i poprosić o pisemną ofertę z kwotą brutto, formą umowy i informacją o składkach.</li>
      </ol>

      <h2>§ 5. Odpowiedzialność</h2>
      <ol>
        <li>Usługodawca dokłada starań, aby informacje były aktualne i rzetelne, jednak warunki ofert mogą zmienić się bez jego wiedzy.</li>
        <li>Usługodawca nie odpowiada za treść umów zawieranych między użytkownikami a agencjami ani za ich wykonanie.</li>
        <li>Ograniczenia z ust. 1–2 nie wyłączają odpowiedzialności wobec konsumentów w zakresie, w jakim wyłączenie jest niedozwolone przez prawo.</li>
      </ol>

      <h2>§ 6. Oferty promowane</h2>
      <p>
        Agencje mogą zamówić płatny pakiet (Standard lub Premium) przez formularz na stronie „Cennik” albo e-mailem.
        Zakres pakietów, ceny, płatności i rezygnację określa „Regulamin usług dla agencji”. Oferty promowane są
        wyświetlane na początku listy i zawsze oznaczone etykietą „Oferta promowana”. Opłata nie wpływa na prezentowane
        stawki, warunki ani opinie. Agencje z pakietem Premium mogą też wyświetlać baner reklamowy na liście agencji
        i w zakładce „Zlecenia”. Baner jest zawsze oznaczony słowem „Reklama” i nie zmienia kolejności ani danych agencji.
        Zasady kolejności opisuje strona „Jak tworzymy ranking”.
      </p>

      <h2 id="opinie">§ 7. Opinie opiekunek</h2>
      <ol>
        <li>Opiekunki i opiekunowie mogą bezpłatnie dodać opinię o agencji: ocenę od 1 do 5 i opis swojego doświadczenia. Podpis jest dowolny i nie musi zawierać imienia.</li>
        <li>Dodając opinię, autor oświadcza, że opisuje własne doświadczenie ze współpracy z agencją oraz że nie jest pracownikiem tej agencji ani agencji konkurencyjnej.</li>
        <li>Każdą opinię Usługodawca sprawdza przed publikacją. Nie publikuje opinii obraźliwych, zawierających dane osobowe innych osób (np. nazwiska, numery telefonów, adresy rodzin), reklam, spamu ani opinii, które nie dotyczą współpracy z agencją. Opinie krytyczne, zgodne z tymi zasadami, są publikowane tak samo jak pozytywne.</li>
        <li>Usługodawca nie ma możliwości potwierdzenia, że autor opinii faktycznie współpracował z agencją. Opiera się na oświadczeniu z ust. 2 i usuwa opinie, co do których ma uzasadnione wątpliwości.</li>
        <li>Zasady sprawdzania są takie same dla wszystkich agencji, także dla agencji, w której pracuje Usługodawca. Ta agencja jest oznaczona na stronie.</li>
        <li>Opinie wyrażają zdanie ich autorów, a nie Usługodawcy. Średnia ocena to zwykła średnia wszystkich opublikowanych ocen. Opinie nie wpływają na kolejność agencji na liście.</li>
        <li>Każdy może zgłosić opinię naruszającą regulamin przyciskiem „Zgłoś naruszenie”. Agencja może też napisać na {owner.email}. Usługodawca rozpatruje zgłoszenie w ciągu 14 dni.</li>
        <li>Agencja może odpowiedzieć na opinię o sobie, wysyłając odpowiedź na {owner.email}. Odpowiedź jest publikowana pod opinią i oznaczona jako odpowiedź agencji. Odpowiedź nie powoduje usunięcia ani zmiany opinii.</li>
        <li>Autor może poprosić o usunięcie swojej opinii, pisząc na {owner.email} i wskazując agencję, datę i treść opinii.</li>
      </ol>

      <h2>§ 8. Zgłaszanie błędów i reklamacje</h2>
      <ol>
        <li>Błędne lub nieaktualne dane oraz reklamacje dotyczące działania serwisu można zgłaszać na adres {owner.email}.</li>
        <li>Usługodawca odpowiada na zgłoszenie w ciągu 14 dni.</li>
        <li>Agencja, której dotyczy oferta, może zażądać poprawienia danych o swojej ofercie.</li>
      </ol>

      <h2>§ 9. Dane osobowe</h2>
      <p>Zasady przetwarzania danych osobowych opisuje Polityka prywatności.</p>

      <h2>§ 10. Postanowienia końcowe</h2>
      <ol>
        <li>Usługodawca może zmienić regulamin z ważnych przyczyn, np. zmiany przepisów lub zakresu usług. Zmiany publikuje w serwisie co najmniej 7 dni przed ich wejściem w życie.</li>
        <li>W sprawach nieuregulowanych stosuje się prawo polskie. Konsument może skorzystać z pozasądowych sposobów rozwiązywania sporów, np. pomocy miejskiego lub powiatowego rzecznika konsumentów.</li>
      </ol>
    </article>
  );
}
