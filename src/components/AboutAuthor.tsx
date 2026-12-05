// Krótki blok „Kto prowadzi serwis” na stronie głównej; pełny opis jest na stronie „Jak tworzymy ranking”.
export default function AboutAuthor() {
  return (
    <section className="author" aria-labelledby="author-h">
      <img src="/autorka.jpg" alt="Karolina Woźniak" width={96} height={96} />
      <div>
        <div className="eyebrow">Kto prowadzi Stawki Agencji</div>
        <h2 id="author-h">Karolina Woźniak</h2>
        <p>
          Byłam opiekunką, pracowałam w dyspozycji, byłam menedżerką i dyrektorką oddziału agencji opiekuńczej. Znam tę
          branżę od zaplecza i chcę, żeby opiekunki miały uczciwą grę.{" "}
          <a href="/jak-tworzymy-ranking#o-autorce">Poznaj mnie</a>
        </p>
      </div>
    </section>
  );
}
