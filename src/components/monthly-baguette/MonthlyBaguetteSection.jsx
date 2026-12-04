import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { ArrowUpRight } from "lucide-react";

import { monthlyBaguette } from "../../data/monthlyBaguette";
import { useLanguage } from "../../i18n/LanguageContext";
import { getLocalizedValue } from "../../i18n/localize";
import { pagePath } from "../../lib/navigation";
import Reveal from "../ui/Reveal";

/*
 * =======================================================
 * BAGUETTE DEL MESE (HOME)
 * =======================================================
 *
 * Sezione rettangolare subito dopo le
 * serate:
 *
 * - a sinistra il titolo
 *   "Scopri la baguette del mese di …!"
 *
 * - a destra, più larga, le foto che
 *   scorrono in orizzontale una dopo
 *   l’altra, con sotto la riga degli
 *   ingredienti.
 *
 * Il contenuto NON si modifica qui ma in
 * src/data/monthlyBaguette.js, che usa
 * anche il menu.
 *
 * La struttura a due colonne è la stessa
 * della sezione serate (310px / 350px a
 * sinistra), così le due sezioni restano
 * allineate una sotto l’altra.
 */

const SLIDE_INTERVAL_MS = 5000;

const SLIDE_DURATION_MS = 900;

/*
 * =======================================================
 * SCORRIMENTO DELLE FOTO
 * =======================================================
 *
 * Le foto stanno su una striscia che si
 * sposta verso sinistra di una foto alla
 * volta.
 *
 * Per un giro continuo, in fondo alla
 * striscia c’è una copia della prima
 * foto: quando la raggiungiamo torniamo
 * all’inizio senza animazione, e chi
 * guarda vede sempre e solo uno
 * scorrimento in avanti (3 → 1 compreso).
 *
 * Con "riduci animazioni" lo scorrimento
 * automatico non parte: resta la prima
 * foto e i pallini continuano a
 * funzionare, senza transizione.
 */
function useSlideshow(count) {
  const [index, setIndex] =
    useState(0);

  const [animated, setAnimated] =
    useState(true);

  const [paused, setPaused] =
    useState(false);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  useEffect(() => {
    const query =
      window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      );

    if (!query) {
      return undefined;
    }

    const update = () => {
      setReduceMotion(query.matches);
    };

    update();

    query.addEventListener?.(
      "change",
      update
    );

    return () => {
      query.removeEventListener?.(
        "change",
        update
      );
    };
  }, []);

  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      reduceMotion
    ) {
      return undefined;
    }

    const timer = window.setInterval(
      () => {
        /*
         * Con la scheda in background il
         * browser può saltare la fine della
         * transizione: non avanziamo, così
         * l’indice non esce dalla striscia.
         */
        if (document.hidden) return;

        setAnimated(true);

        setIndex((current) =>
          current >= count
            ? current
            : current + 1
        );
      },
      SLIDE_INTERVAL_MS
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [count, paused, reduceMotion]);

  /*
   * Arrivati sulla copia della prima foto
   * torniamo all’inizio senza animazione,
   * poi la riattiviamo al frame dopo.
   */
  const handleTransitionEnd =
    useCallback((event) => {
      /*
       * Ascoltiamo solo lo scorrimento
       * della striscia: le foto hanno una
       * loro transizione (luminosità al
       * passaggio del mouse) che risale
       * fin qui e non deve contare.
       */
      if (
        event.target !==
          event.currentTarget ||
        event.propertyName !==
          "transform"
      ) {
        return;
      }

      if (index < count) return;

      setAnimated(false);
      setIndex(0);
    }, [count, index]);

  useEffect(() => {
    if (animated) return undefined;

    const frame =
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnimated(true);
        });
      });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [animated]);

  const goTo = useCallback(
    (nextIndex) => {
      setAnimated(true);
      setIndex(nextIndex);
    },
    []
  );

  return {
    index,
    activeDot: index % count,
    animated:
      animated && !reduceMotion,
    goTo,
    setPaused,
    handleTransitionEnd,
  };
}

function Slideshow({
  images,
  alt,
  slideLabel,
}) {
  const {
    index,
    activeDot,
    animated,
    goTo,
    setPaused,
    handleTransitionEnd,
  } = useSlideshow(images.length);

  const track = images.length > 1
    ? [...images, images[0]]
    : images;

  return (
    <div
      className="
        group/slides
        relative

        aspect-[16/10]
        w-full
        overflow-hidden

        rounded-[6px]
        bg-card-bg

        sm:aspect-[16/9]
      "
      onMouseEnter={() =>
        setPaused(true)
      }
      onMouseLeave={() =>
        setPaused(false)
      }
      onFocus={() =>
        setPaused(true)
      }
      onBlur={() =>
        setPaused(false)
      }
    >
      <div
        className="
          flex
          h-full
          w-full
        "
        style={{
          transform: `translate3d(-${index * 100}%, 0, 0)`,
          transition: animated
            ? `transform ${SLIDE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
            : "none",
        }}
        onTransitionEnd={
          handleTransitionEnd
        }
      >
        {track.map(
          (source, slideIndex) => (
            <img
              key={`${source}-${slideIndex}`}
              src={source}
              /*
               * Solo la prima foto è
               * descritta: le altre (e la
               * copia finale) mostrano lo
               * stesso piatto.
               */
              alt={
                slideIndex === 0
                  ? alt
                  : ""
              }
              aria-hidden={
                slideIndex === 0
                  ? undefined
                  : "true"
              }
              /*
               * Niente loading="lazy": le foto
               * fuori dal riquadro sono spostate
               * di lato e il browser le
               * caricherebbe solo all’ultimo,
               * mostrando un riquadro vuoto
               * durante lo scorrimento.
               */
              decoding="async"
              draggable="false"
              className="
                h-full
                w-full
                shrink-0

                object-cover
                object-center

                brightness-[0.95]
                saturate-[0.94]

                transition-[filter]
                duration-700

                group-hover/slides:brightness-100
              "
            />
          )
        )}
      </div>

      {images.length > 1 && (
        <div
          className="
            absolute
            bottom-[12px]
            right-[12px]

            flex
            items-center
            gap-[4px]

            rounded-full
            bg-[#2F2A21]/35

            px-[6px]
            py-[5px]

            backdrop-blur-[2px]

            sm:bottom-[16px]
            sm:right-[16px]
          "
        >
          {images.map(
            (_, dotIndex) => (
              <button
                key={dotIndex}
                type="button"
                onClick={() =>
                  goTo(dotIndex)
                }
                aria-label={`${slideLabel} ${
                  dotIndex + 1
                }`}
                aria-current={
                  activeDot === dotIndex
                    ? "true"
                    : undefined
                }
                className="
                  group/dot

                  flex
                  h-[18px]
                  w-[18px]
                  items-center
                  justify-center

                  rounded-full
                  border-0
                  bg-transparent
                  p-0

                  focus-visible:outline-none
                  focus-visible:ring-1
                  focus-visible:ring-[#F3ECDE]
                "
              >
                <span
                  aria-hidden="true"
                  className={`
                    block
                    h-[6px]
                    rounded-full

                    transition-[width,background-color]
                    duration-500

                    [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]

                    ${
                      activeDot ===
                      dotIndex
                        ? "w-[14px] bg-[#F3ECDE]"
                        : "w-[6px] bg-[#F3ECDE]/55 group-hover/dot:bg-[#F3ECDE]/85"
                    }
                  `}
                />
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default function MonthlyBaguetteSection() {
  const {
    language,
    t,
  } = useLanguage();

  if (!monthlyBaguette.enabled) {
    return null;
  }

  const month = getLocalizedValue(
    monthlyBaguette.month,
    language
  );

  const ingredients =
    monthlyBaguette.ingredients[
      language
    ] ??
    monthlyBaguette.ingredients.it;

  return (
    <section
      id="baguette-del-mese"
      className="
        border-t
        border-[#D8D2C6]

        bg-[#EEE9DC]
        text-[#2F2A21]
      "
    >
      <div
        className="
          mx-auto
          w-full
          max-w-[1280px]

          lg:grid
          lg:grid-cols-[310px_minmax(0,1fr)]

          xl:grid-cols-[350px_minmax(0,1fr)]
        "
      >
        {/* =============================================
            SINISTRA: TITOLO
            ============================================= */}

        <Reveal
          distance={16}
          className="
            px-[22px]
            pb-[22px]
            pt-[30px]

            sm:px-8
            sm:pb-[28px]
            sm:pt-[36px]

            lg:flex
            lg:flex-col
            lg:border-r
            lg:border-[#D8D2C6]
            lg:px-10
            lg:py-[44px]

            xl:px-12
            xl:py-[50px]
          "
        >
          <p
            className="
              font-sans
              text-[10px]
              font-medium
              uppercase
              tracking-[0.34em]
              text-[#635B4E]

              sm:text-[11px]
            "
          >
            {t(
              "monthlyBaguette.eyebrow"
            )}
          </p>

          <h2
            className="
              mt-[14px]

              font-serif
              text-[38px]
              font-normal
              leading-[0.95]
              text-[#2F2A21]

              sm:text-[44px]

              lg:mt-[18px]
              lg:text-[50px]

              xl:text-[56px]
            "
          >
            {t(
              "monthlyBaguette.titleBefore"
            )}{" "}
            <span className="italic text-[#635B4E]">
              {month}
            </span>
            {t(
              "monthlyBaguette.titleAfter"
            )}
          </h2>

          <p
            className="
              mt-[16px]
              max-w-[420px]

              font-sans
              text-[13px]
              leading-[21px]
              text-[#635B4E]

              sm:text-[14px]
              sm:leading-[22px]

              lg:mt-[24px]
              lg:max-w-[245px]
              lg:text-[15px]
              lg:leading-[24px]

              xl:max-w-[260px]
            "
          >
            {t(
              "monthlyBaguette.description"
            )}
          </p>

          <div
            className="
              mt-[22px]

              flex
              items-baseline
              gap-[18px]

              lg:mt-auto
              lg:pt-[28px]
            "
          >
            <span
              className="
                font-serif
                text-[28px]
                leading-none
                text-[#2F2A21]

                lg:text-[30px]
              "
            >
              {monthlyBaguette.price}
            </span>

            <a
              href={`${pagePath("/menu/cucina")}#baguette`}
              className="
                group/baguette-cta

                inline-flex
                items-center
                gap-[8px]

                border-b
                border-[#A99B7F]
                pb-[5px]

                font-sans
                text-[10px]
                font-medium
                uppercase
                tracking-[0.18em]
                text-[#635B4E]
                no-underline

                transition-[color,border-color]
                duration-300

                hover:border-[#7C644A]
                hover:text-[#2F2A21]

                active:text-[#2F2A21]

                focus-visible:border-[#7C644A]
                focus-visible:text-[#2F2A21]
                focus-visible:outline-none
              "
            >
              {t(
                "monthlyBaguette.viewOnMenu"
              )}

              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.3}
                className="
                  h-[14px]
                  w-[14px]

                  transition-transform
                  duration-300

                  group-hover/baguette-cta:-translate-y-[2px]
                  group-hover/baguette-cta:translate-x-[2px]

                  group-focus-visible/baguette-cta:-translate-y-[2px]
                  group-focus-visible/baguette-cta:translate-x-[2px]
                "
              />
            </a>
          </div>
        </Reveal>

        {/* =============================================
            DESTRA: FOTO + INGREDIENTI
            ============================================= */}

        <Reveal
          delay={110}
          distance={14}
          className="
            px-[14px]
            pb-[30px]

            sm:px-8
            sm:pb-[38px]

            lg:px-10
            lg:py-[44px]

            xl:px-12
            xl:py-[50px]
          "
        >
          <Slideshow
            images={
              monthlyBaguette.images
            }
            alt={t(
              "monthlyBaguette.imageAlt"
            )}
            slideLabel={t(
              "monthlyBaguette.slideLabel"
            )}
          />

          <div
            className="
              mt-[18px]

              border-t
              border-[#B9A37A]/70

              pt-[14px]

              sm:mt-[22px]
              sm:flex
              sm:items-baseline
              sm:gap-[22px]
              sm:pt-[16px]
            "
          >
            <h3
              className="
                shrink-0

                font-sans
                text-[9px]
                font-medium
                uppercase
                tracking-[0.28em]
                text-[#8A7558]

                sm:text-[10px]
              "
            >
              {t(
                "monthlyBaguette.ingredients"
              )}
            </h3>

            <ul
              className="
                mt-[8px]

                flex
                flex-wrap
                items-baseline
                gap-x-[10px]
                gap-y-[4px]

                font-serif
                text-[18px]
                leading-[1.25]
                text-[#2F2A21]

                sm:mt-0
                sm:text-[19px]

                lg:text-[20px]
              "
            >
              {ingredients.map(
                (ingredient, index) => (
                  <li
                    key={ingredient}
                    className="
                      flex
                      items-baseline
                      gap-x-[10px]
                    "
                  >
                    {ingredient}

                    {/*
                     * Il separatore sta dopo la
                     * voce: se la riga va a capo
                     * resta in fondo alla riga
                     * sopra invece di aprire
                     * quella sotto.
                     */}
                    {index <
                      ingredients.length -
                        1 && (
                      <span
                        aria-hidden="true"
                        className="text-[#B9A37A]"
                      >
                        ·
                      </span>
                    )}
                  </li>
                )
              )}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
