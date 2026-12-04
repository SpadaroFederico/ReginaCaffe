/*
 * =======================================================
 * BAGUETTE DEL MESE
 * =======================================================
 *
 * È l’UNICO punto da modificare quando
 * cambia la baguette del mese.
 *
 * Da qui leggono sia:
 *
 * - la sezione in home, subito dopo
 *   le serate (MonthlyBaguetteSection)
 *
 * - il menu, dove la baguette compare
 *   in cima a "Le nostre baguette" con
 *   l’etichetta "Novità" che pulsa
 *
 * Per cambiare baguette basta:
 *
 * 1. mettere le nuove foto in /public
 *    (meglio in .webp, orizzontali)
 *    e aggiornare "images" qui sotto,
 *    nell’ordine in cui devono scorrere;
 *
 * 2. aggiornare "month", "price" e
 *    "ingredients" nelle tre lingue.
 *
 * Per nasconderla del tutto (sezione in
 * home + voce nel menu) basta mettere
 * "enabled: false".
 *
 * Come nel resto dei dati, i testi
 * tradotti hanno la forma:
 *
 * { it: "...", en: "...", fr: "..." }
 *
 * e se una traduzione manca viene
 * mostrato l’italiano.
 */
export const monthlyBaguette = {
  enabled: true,

  /*
   * Mese mostrato nel titolo in home:
   * "Scopri la baguette del mese di …!"
   */
  month: {
    it: "Dicembre",
    en: "December",
    fr: "décembre",
  },

  /*
   * Nome con cui compare nel menu.
   */
  name: {
    it: "Baguette del mese",
    en: "Baguette of the month",
    fr: "Baguette du mois",
  },

  price: "€ 8",

  /*
   * Foto che scorrono in home,
   * nell’ordine indicato.
   */
  images: [
    "/img-evidenza1.webp",
    "/img-evidenza2.webp",
    "/img-evidenza3.webp",
  ],

  /*
   * Ingredienti, uno per voce.
   *
   * In home diventano la riga sotto le
   * foto; nel menu vengono uniti nella
   * descrizione della baguette.
   */
  ingredients: {
    it: [
      "Crema di rape",
      "Stracciatella",
      "Salsiccia di bovino a punta di coltello",
      "Pomodori secchi",
      "Taralli pugliesi sbriciolati",
    ],
    en: [
      "Turnip-top cream",
      "Stracciatella",
      "Knife-cut beef sausage",
      "Sun-dried tomatoes",
      "Crumbled Apulian taralli",
    ],
    fr: [
      "Crème de fanes de navet",
      "Stracciatella",
      "Saucisse de bœuf coupée au couteau",
      "Tomates séchées",
      "Taralli des Pouilles émiettés",
    ],
  },
};

/*
 * =======================================================
 * VOCE PER IL MENU
 * =======================================================
 *
 * Trasforma la baguette del mese in una
 * normale voce del menu, con in più
 * "isNew" che fa comparire l’etichetta
 * "Novità".
 *
 * La descrizione è la lista ingredienti
 * unita in una frase:
 *
 * "A, B, C e D."
 */
const AND_WORD = {
  it: "e",
  en: "and",
  fr: "et",
};

function joinIngredients(
  list,
  language
) {
  if (list.length < 2) {
    return list.join("");
  }

  const [first, ...rest] =
    list.map((ingredient, index) =>
      index === 0
        ? ingredient
        : ingredient.charAt(0).toLowerCase() +
          ingredient.slice(1)
    );

  const last = rest.pop();

  return `${[first, ...rest].join(", ")} ${AND_WORD[language]} ${last}.`;
}

export function getMonthlyBaguetteMenuItem() {
  if (!monthlyBaguette.enabled) {
    return null;
  }

  const description = Object.fromEntries(
    Object.entries(
      monthlyBaguette.ingredients
    ).map(([language, list]) => [
      language,
      joinIngredients(
        list,
        language
      ),
    ])
  );

  return {
    name: monthlyBaguette.name,
    price: monthlyBaguette.price,
    description,
    isNew: true,
  };
}
