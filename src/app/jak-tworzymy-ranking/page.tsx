import type { Metadata } from "next";

export const metadata: Metadata = { title: "Jak tworzymy ranking" };

export default function RankingPage() {
  return (
    <article className="prose">
      <div className="eyebrow">Przejrzystość</div>
      <h1>Jak tworzymy ranking</h1>
      <h2>Skąd pochodzą dane</h2>
      <p>
        Stawki i warunki zbieramy z publicznych ogłoszeń agencji oraz z informacji przekazanych przez agencje. Przy każdej
        ofercie podajemy datę ostatniej weryfikacji i, jeśli to możliwe, link do źródła.
      </p>
      <h2>„Dane potwierdzone przez agencję”</h2>
      <p>
        Ten znaczek oznacza, że agencja sama sprawdziła i potwierdziła informacje o swojej ofercie w podanym dniu. Nie
        oznacza, że my je zweryfikowaliśmy ani że oferta jest lepsza od innych. Znaczek i logo agencji mogą być częścią
        płatnego pakietu, ale nie wpływają na kolejność ofert, stawki ani opinie.
      </p>
      <h2>Kolejność ofert</h2>
      <p>
        Domyślnie oferty są uporządkowane według najwyższej stawki miesięcznej netto. Możesz zmienić kolejność na stawkę
        minimalną, nazwę lub datę weryfikacji.
      </p>
      <h2 id="o-autorce">O autorce</h2>
      <div className="author-full">
        <img src="/autorka.jpg" alt="Karolina Woźniak" width={96} height={96} />
        <div>
          <b>Karolina Woźniak</b>
          <span>Opiekunka · dyspozycja · menedżerka · dyrektorka oddziału</span>
        </div>
      </div>
      <p>
        Nazywam się Karolina Woźniak. Znam tę pracę z każdej strony: byłam opiekunką, pracowałam w dziale dyspozycji,
        byłam menedżerką i dyrektorką oddziału agencji opiekuńczej. Wiem, jak to wygląda od zaplecza: jak powstają
        stawki, czego agencje nie mówią przy rekrutacji i gdzie opiekunki najczęściej tracą pieniądze.
      </p>
      <p>
        Stawki Agencji założyłam, żeby opiekunki miały uczciwą grę: jasne stawki, porównanie warunków w jednym miejscu
        i możliwość podzielenia się opinią o swojej agencji. Każda agencja może publicznie odpowiedzieć na opinię, a to
        motywuje do poprawy na przyszłość.
      </p>
      <p>
        Nie jestem dziś związana z żadną agencją. Gdyby to się zmieniło, ta agencja zostanie oznaczona na liście
        etykietą „Tu pracuje autorka serwisu”. Wszystkie agencje są sortowane według tych samych zasad, a dane o każdej
        z nich pochodzą ze źródeł podanych przy ofercie.
      </p>
      <h2>Oferty promowane</h2>
      <p>
        Agencje mogą wykupić promowanie oferty. Oferty promowane wyświetlamy na początku listy i zawsze oznaczamy etykietą
        „Oferta promowana”. Opłata nie wpływa na podawane stawki ani na treść oferty.
      </p>
      <h2>Reklamy agencji</h2>
      <p>
        Na liście agencji i w zakładce „Zlecenia” może pojawić się baner reklamowy agencji. Przygotowujemy go na podstawie
        informacji od agencji i zawsze oznaczamy słowem „Reklama”. Baner nie zmienia kolejności agencji, ich stawek ani opinii.
        Zanim skorzystasz z oferty z reklamy, porównaj ją z warunkami innych agencji na liście.
      </p>
      <p>Pakiety i ceny dla agencji: <a href="/cennik">cennik</a>. Pytania: napisz na adres podany w regulaminie.</p>
    </article>
  );
}
