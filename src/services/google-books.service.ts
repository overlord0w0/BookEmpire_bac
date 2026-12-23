import axios from "axios";
import { BookGenreEnum } from "../constants/enums";
import { IExternalBookSuggestion } from "../types/book.type";

export type ExternalSearchMode = "all" | "title" | "author";

interface CacheEntry {
  data: IExternalBookSuggestion[];
  expiresAt: number;
}

// Характерні російські слова (яких немає в українській мові)
const RUSSIAN_MARKERS_REGEX =
  /(^|[^а-яіїєґёъыэ])(и|об|из|от|как|что|чтобы|это|этот|эта|этого|этой|этих|его|ее|её|они|она|он|мы|но|или|же|бы|ли|ни|все|всё|всех|всем|всегда|никогда|очень|только|когда|если|здесь|сейчас|потом|после|перед|между|который|которая|которое|которые|которых|самый|самая|самое|новый|новая|новое|новые|старый|большой|маленький|первый|второй|третий|последний|другой|другие|свой|своя|свое|наш|ваш|один|одна|одно|мир|мира|мире|жизнь|жизни|любовь|любви|время|времени|история|истории|человек|люди|людей|город|города|день|дней|ночь|глаза|путь|война|смерть|тайна|тайны|тайная|комната|магия|королевство|империя|властелин|колец|философский|камень|узник|орден|феникса|принц|дары|ведьмак|гарри|поттер|стивен|кинг|джоан|роулинг|александр|николай|дмитрий|сергей|елена|мария|анна|иван|михаил|владимир|алексей|андрей|наталья|татьяна|ольга|светлана|россия|россии|русский|русская|русское|русские|москва|петербург|спб|издательство|издание|перевод|сборник|собрание|сочинений|сочинения|глава|часть|книги|книгу|книге|книгой|авторский|романа|романе|повесть|рассказ|рассказы|сказка|сказки|стихи|стихотворения|полное|полный|эксмо|аст|азбука|росмэн|росмен|махаон|укрслово|стойчева)([^а-яіїєґёъыэ]|$)/i;

// Характерні російські закінчення (коли немає українських літер і/ї/є/ґ)
const RUSSIAN_SUFFIX_REGEX =
  /[а-я]{3,}(ский|ская|ское|ские|ского|ской|ских|ться|тся|ого|его|ому|ему|ии|ия|ий|ая|ое|ые|ых|ым|ыми|ние|ение|ость|ество|ства|ство)([^а-яіїєґ]|$)/i;

// Повне блокування російських авторів / видань будь-якою мовою та в будь-якому відмінку
const BLOCKED_RUSSIAN_AUTHORS_REGEX =
  /(pushkin|tolstoy|tolstoi|dostoevsk|dostoyevsk|chekhov|lermontov|turgenev|bulgakov|solzhenitsyn|pasternak|nabokov|pelevin|lukyanenko|akunin|dontsova|marinina|yesenin|esenin|mayakovsky|akhmatova|tsvetaeva|brodsky|gorky|sholokhov|ostrovsky|nekrasov|krylov|goncharov|kuprin|bunin|пушкін|пушкин|толсто|достоєвськ|достоевск|чехов|лермонтов|тургенєв|тургенев|булгаков|солженіцин|солженицын|пелевін|пелевин|лук'яненко|лукьяненко|акунін|акунин|єсенін|есенин|маяковськ|маяковск|ахматов|цвєтаєв|цветаев|горьк|шолохов|крилов|крылов|бунін|бунин|купрін|куприн|російського письменника|російської письменниці|російського поета)/i;

class GoogleBooksService {
  private cache = new Map<string, CacheEntry>();

  private stripHtml(raw: string): string {
    if (!raw) return "";
    return raw
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  /**
   * Жорстка перевірка на російськомовні книги та російських авторів.
   * Повертає true, якщо книгу потрібно повністю відфільтрувати.
   */
  private isRussianBook(
    title: string,
    author: string,
    description: string,
    languages: string[] = []
  ): boolean {
    const combined = `${title || ""} ${author || ""} ${description || ""}`;
    const titleAndAuthor = `${title || ""} ${author || ""}`;

    // 1. Унікальні російські літери (ы, э, ъ, ё)
    if (/[ыэъё]/i.test(combined)) {
      return true;
    }

    // 2. Блокування російських авторів (у назві, авторі та описі)
    if (BLOCKED_RUSSIAN_AUTHORS_REGEX.test(combined)) {
      return true;
    }

    // 3. Коди мови з Open Library (якщо є rus і немає ukr)
    const lowerLangs = languages.map((l) => String(l).toLowerCase());
    if (
      (lowerLangs.includes("rus") || lowerLangs.includes("ru")) &&
      !lowerLangs.includes("ukr") &&
      !lowerLangs.includes("uk")
    ) {
      return true;
    }

    // 4. Лінгвістичний аналіз кириличного тексту
    const hasCyrillic = /[а-яіїєґ]/i.test(combined);
    if (hasCyrillic) {
      const hasUkrainianChars = /[іїєґ]/i.test(combined);
      const hasUkrainianTitleOrAuthor = /[іїєґ]/i.test(titleAndAuthor);

      if (RUSSIAN_MARKERS_REGEX.test(titleAndAuthor) && !hasUkrainianTitleOrAuthor) {
        return true;
      }

      if (!hasUkrainianChars) {
        if (RUSSIAN_MARKERS_REGEX.test(combined) || RUSSIAN_SUFFIX_REGEX.test(combined)) {
          return true;
        }
        const cyrillicCharsCount = (combined.match(/[а-я]/gi) || []).length;
        if (cyrillicCharsCount >= 35) {
          return true;
        }
      } else {
        const ruMatches = (
          description.match(
            /(^|[^а-яіїєґ])(и|что|это|его|как|для|из|от|книга|россии|москва|издательство|перевод|который|которая)([^а-яіїєґ]|$)/gi
          ) || []
        ).length;
        if (ruMatches >= 3) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Перевіряє, що книга дійсно релевантна запиту користувача (відсікає випадковий шум із Open Library)
   */
  private isRelevantToQuery(
    query: string,
    title: string,
    author: string,
    description: string
  ): boolean {
    const tokens = query
      .toLowerCase()
      .split(/[\s,.\-:'"]+/)
      .filter((w) => w.length >= 2);
    if (tokens.length === 0) return true;

    const haystack = `${title} ${author} ${description}`.toLowerCase();
    return tokens.some((tok) => haystack.includes(tok.slice(0, Math.max(3, tok.length - 1))));
  }

  private mapCategoriesToGenre(categories: string[] = []): BookGenreEnum | undefined {
    const joined = categories.join(" ").toLowerCase();
    if (!joined) return undefined;

    if (/(fantasy|sci-fi|science fiction|фентезі|фантастика|магіч|чарівн)/.test(joined)) {
      return BookGenreEnum.FANTASY;
    }
    if (/(mystery|thriller|detective|crime|suspense|детектив|трилер|кримінал)/.test(joined)) {
      return BookGenreEnum.DETECTIVE;
    }
    if (/(romance|love|романтик|кохан)/.test(joined)) {
      return BookGenreEnum.ROMANCE;
    }
    if (/(psychology|self-help|self improvement|психолог|саморозвиток)/.test(joined)) {
      return BookGenreEnum.PSYCHOLOGY;
    }
    if (/(business|economics|finance|management|бізнес|економік)/.test(joined)) {
      return BookGenreEnum.BUSINESS;
    }
    if (/(science|computer|programming|technology|software|наук|програмуван)/.test(joined)) {
      return BookGenreEnum.SCIENCE;
    }
    if (/(history|biography|memoir|історі|біограф)/.test(joined)) {
      return BookGenreEnum.HISTORY;
    }
    if (/(children|kids|juvenile|дитяч|казк)/.test(joined)) {
      return BookGenreEnum.CHILDREN;
    }
    if (/(comics|manga|graphic novel|комікс|манга)/.test(joined)) {
      return BookGenreEnum.COMICS;
    }
    if (/(fiction|literature|classic|novel|poetry|художн|літератур|роман|поезі|повість)/.test(joined)) {
      return BookGenreEnum.FICTION;
    }
    return undefined;
  }

  /**
   * 1. Apple Books (iTunes Search API) — без 429, із суворою фільтрацією російськомовних книг
   */
  private async searchAppleBooks(
    query: string,
    mode: ExternalSearchMode,
    country: "ua" | "us"
  ): Promise<IExternalBookSuggestion[]> {
    try {
      const params: Record<string, any> = {
        term: query,
        media: "ebook",
        entity: "ebook",
        limit: 25,
        country,
      };
      if (mode === "author") {
        params.attribute = "authorTerm";
      } else if (mode === "title") {
        params.attribute = "titleTerm";
      }

      const { data } = await axios.get("https://itunes.apple.com/search", {
        params,
        timeout: 5500,
      });

      const results = Array.isArray(data?.results) ? data.results : [];
      const filtered: IExternalBookSuggestion[] = [];

      for (const item of results) {
        const title = item.trackName || "";
        const author = item.artistName || "";
        const cleanDesc = this.stripHtml(item.description || "");

        if (!title || this.isRussianBook(title, author, cleanDesc)) {
          continue;
        }
        if (!this.isRelevantToQuery(query, title, author, cleanDesc)) {
          continue;
        }

        const rawCover = String(item.artworkUrl100 || item.artworkUrl60 || "");
        const coverImage = rawCover
          ? rawCover.replace(/100x100bb|60x60bb/, "600x600bb")
          : "";
        const genres: string[] = Array.isArray(item.genres) ? item.genres : [];

        filtered.push({
          googleBookId: `apple_${item.trackId}`,
          title,
          author: author || "Невідомий автор",
          description:
            cleanDesc.length > 900
              ? cleanDesc.slice(0, 900).trim() + "..."
              : cleanDesc || `Книга «${title}» (${author}).`,
          coverImage,
          publishedYear: item.releaseDate ? String(item.releaseDate).slice(0, 4) : "",
          categories: genres,
          suggestedGenre: this.mapCategoriesToGenre(genres),
        });

        if (filtered.length >= 6) break;
      }

      return filtered;
    } catch {
      return [];
    }
  }

  /**
   * 2. Open Library API — виключно без російських книг та з перевіркою релевантності
   */
  private async searchOpenLibrary(
    query: string,
    mode: ExternalSearchMode,
    preferUkrainian = false
  ): Promise<IExternalBookSuggestion[]> {
    try {
      const params: Record<string, any> = {
        limit: 20,
        fields:
          "key,title,author_name,first_publish_year,cover_i,isbn,number_of_pages_median,subject,first_sentence,language",
      };

      if (mode === "author") {
        params.author = query;
      } else if (mode === "title") {
        params.title = query;
      } else {
        params.q = query;
      }

      if (preferUkrainian) {
        params.language = "ukr";
      }

      const { data } = await axios.get("https://openlibrary.org/search.json", {
        params,
        timeout: 5500,
        headers: {
          "User-Agent": "BookEmpireApp/1.0 (book-exchange-platform)",
        },
      });

      const docs = Array.isArray(data?.docs) ? data.docs : [];
      const cleanDocs = docs
        .filter((doc: any) => {
          const title = doc.title || "";
          const author = Array.isArray(doc.author_name)
            ? doc.author_name.slice(0, 2).join(", ")
            : "";
          const firstSentence = Array.isArray(doc.first_sentence)
            ? String(doc.first_sentence[0] || "")
            : String(doc.first_sentence || "");
          const langs: string[] = Array.isArray(doc.language) ? doc.language : [];

          return (
            Boolean(title) &&
            !this.isRussianBook(title, author, firstSentence, langs) &&
            this.isRelevantToQuery(query, title, author, firstSentence)
          );
        })
        .slice(0, 5);

      const mapped: IExternalBookSuggestion[] = [];

      for (const doc of cleanDocs) {
        const title = doc.title || "Без назви";
        const author = Array.isArray(doc.author_name)
          ? doc.author_name.slice(0, 2).join(", ")
          : "Невідомий автор";
        const coverImage = doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
          : "";
        const subjects: string[] = Array.isArray(doc.subject)
          ? doc.subject.slice(0, 6)
          : [];

        let description = "";
        if (Array.isArray(doc.first_sentence) && doc.first_sentence[0]) {
          description = String(doc.first_sentence[0]);
        } else if (typeof doc.first_sentence === "string") {
          description = doc.first_sentence;
        }

        if (!description && doc.key) {
          try {
            const workRes = await axios.get(`https://openlibrary.org${doc.key}.json`, {
              timeout: 2200,
            });
            const rawWorkDesc = workRes.data?.description;
            if (typeof rawWorkDesc === "string") {
              description = rawWorkDesc;
            } else if (rawWorkDesc?.value) {
              description = String(rawWorkDesc.value);
            }
          } catch {
            // ignore
          }
        }

        const cleanDesc = this.stripHtml(description);

        if (this.isRussianBook(title, author, cleanDesc, doc.language || [])) {
          continue;
        }

        mapped.push({
          googleBookId: `ol_${doc.key || title}`,
          title,
          author,
          description:
            cleanDesc.length > 900
              ? cleanDesc.slice(0, 900).trim() + "..."
              : cleanDesc ||
                `Книга «${title}» (${author})${
                  doc.first_publish_year ? `, видання ${doc.first_publish_year} року` : ""
                }.`,
          coverImage,
          publishedYear: doc.first_publish_year ? String(doc.first_publish_year) : "",
          pageCount: doc.number_of_pages_median || 0,
          isbn: Array.isArray(doc.isbn) ? doc.isbn[0] : "",
          categories: subjects,
          suggestedGenre: this.mapCategoriesToGenre(subjects),
        });
      }

      return mapped;
    } catch {
      return [];
    }
  }

  /**
   * 3. Українська Вікіпедія — збагачення українським описом та обкладинкою
   */
  private async enrichUkrainianDescription(
    book: IExternalBookSuggestion
  ): Promise<IExternalBookSuggestion> {
    if (book.description.length > 110) return book;
    try {
      const wikiHeaders = {
        "User-Agent": "BookEmpireApp/1.0 (https://bookempire.local; contact@bookempire.local)",
      };
      const searchRes = await axios.get("https://uk.wikipedia.org/w/api.php", {
        params: {
          action: "query",
          list: "search",
          srsearch: `${book.title} ${book.author !== "Невідомий автор" ? book.author : "роман книга"}`,
          format: "json",
          srlimit: 1,
        },
        headers: wikiHeaders,
        timeout: 2500,
      });

      const firstTitle = searchRes.data?.query?.search?.[0]?.title;
      if (!firstTitle) return book;

      const summaryRes = await axios.get(
        `https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          firstTitle
        )}`,
        { headers: wikiHeaders, timeout: 2500 }
      );

      if (summaryRes.data?.extract) {
        const extract = String(summaryRes.data.extract);
        const extractedAuthor =
          book.author && book.author !== "Невідомий автор"
            ? book.author
            : this.extractAuthorFromUkrainianSummary(extract) || book.author;

        return {
          ...book,
          author: extractedAuthor,
          description: extract,
          coverImage: book.coverImage || summaryRes.data?.thumbnail?.source || "",
          suggestedGenre: book.suggestedGenre || this.mapCategoriesToGenre([extract]),
        };
      }
    } catch {
      // ignore
    }
    return book;
  }

  private extractAuthorFromUkrainianSummary(extract: string): string {
    // Витягує повне ім'я автора, включаючи ініціали ("Дж. К. Роулінг", "Джоан Роулінг", "Френка Герберта", "Тараса Шевченка")
    const match = extract.match(
      /(?:письменни(?:ка|ці)|автора|поета)\s+((?:[А-ЯІЇЄҐ][а-яіїєґ'\-]{0,3}\.\s*){0,2}[А-ЯІЇЄҐ][а-яіїєґ'\-]+(?:\s+[А-ЯІЇЄҐ][а-яіїєґ'\-]+)?)/
    );
    if (match?.[1] && match[1].trim().length >= 4) {
      return match[1].trim();
    }
    return "";
  }

  /**
   * 4. Прямий пошук українських книг по Українській Вікіпедії (тільки чисті українські книги)
   */
  private async searchUkrainianWikiBooks(
    query: string,
    mode: ExternalSearchMode
  ): Promise<IExternalBookSuggestion[]> {
    try {
      const wikiHeaders = {
        "User-Agent": "BookEmpireApp/1.0 (https://bookempire.local; contact@bookempire.local)",
      };
      const searchTerm =
        mode === "author" ? `${query} роман книга повість` : `${query} роман книга`;
      const { data } = await axios.get("https://uk.wikipedia.org/w/api.php", {
        params: {
          action: "query",
          list: "search",
          srsearch: searchTerm,
          format: "json",
          srlimit: 6,
        },
        headers: wikiHeaders,
        timeout: 2800,
      });

      const items = Array.isArray(data?.query?.search) ? data.query.search : [];
      const results = await Promise.all(
        items.slice(0, 5).map(async (item: any) => {
          try {
            const summaryRes = await axios.get(
              `https://uk.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
                item.title
              )}`,
              { headers: wikiHeaders, timeout: 2200 }
            );
            const extract = String(summaryRes.data?.extract || "");
            const cleanTitle = String(item.title).replace(/\s*\([^)]*\)\s*$/, "");

            // Беремо тільки статті про книги/романи/повісті/збірки (а не фільми чи акторів)
            const looksLikeBook =
              /(роман|книг|повіст|збірк|поем|трилер|детектив|цикл|новел|оповідан|фентезі|антиутопі|казк|бестселер)/i.test(
                extract
              );
            if (
              !looksLikeBook ||
              this.isRussianBook(cleanTitle, "", extract) ||
              !this.isRelevantToQuery(query, cleanTitle, "", extract)
            ) {
              return null;
            }

            const guessedAuthor =
              mode === "author"
                ? query
                : this.extractAuthorFromUkrainianSummary(extract) || "Невідомий автор";

            return {
              googleBookId: `ukwiki_${item.pageid}`,
              title: cleanTitle,
              author: guessedAuthor,
              description: extract,
              coverImage: summaryRes.data?.thumbnail?.source || "",
              publishedYear: "",
              suggestedGenre: this.mapCategoriesToGenre([extract]),
            } as IExternalBookSuggestion;
          } catch {
            return null;
          }
        })
      );

      return results.filter((r): r is IExternalBookSuggestion => r !== null);
    } catch {
      return [];
    }
  }

  /**
   * Головний метод пошуку до 5 книг — повністю БЕЗ російськомовних книг та російських авторів!
   */
  public async searchExternalBooks(
    query: string,
    mode: ExternalSearchMode = "all"
  ): Promise<IExternalBookSuggestion[]> {
    const cleanQuery = (query || "").trim();
    if (cleanQuery.length < 2) {
      return [];
    }

    const cacheKey = `no_ru_v3:${mode}:${cleanQuery.toLowerCase()}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const isCyrillic = /[а-яіїєґ]/i.test(cleanQuery);
    let combined: IExternalBookSuggestion[] = [];

    if (isCyrillic) {
      // Якщо сам запит написаний російською (містить ы/э/ъ/ё або суто російські маркери без українських літер)
      if (
        /[ыэъё]/i.test(cleanQuery) ||
        (!/[іїєґ]/i.test(cleanQuery) && RUSSIAN_MARKERS_REGEX.test(cleanQuery))
      ) {
        return [];
      }

      const [olUkrResults, olAnyResults, appleUaResults, wikiBooks] =
        await Promise.all([
          this.searchOpenLibrary(cleanQuery, mode, true),
          this.searchOpenLibrary(cleanQuery, mode, false),
          this.searchAppleBooks(cleanQuery, mode, "ua"),
          this.searchUkrainianWikiBooks(cleanQuery, mode),
        ]);

      const mergedOl = [...olUkrResults, ...olAnyResults];
      const enrichedOl = await Promise.all(
        mergedOl.slice(0, 3).map((b) => this.enrichUkrainianDescription(b))
      );

      combined = [...enrichedOl, ...appleUaResults, ...wikiBooks];
    } else {
      const [appleUsResults, olResults] = await Promise.all([
        this.searchAppleBooks(cleanQuery, mode, "us"),
        this.searchOpenLibrary(cleanQuery, mode, false),
      ]);
      combined = [...appleUsResults, ...olResults];
    }

    // Фінальна перевірка на російську мову/авторів + дедуплікація, повертаємо до 5 книг
    const seen = new Set<string>();
    const unique: IExternalBookSuggestion[] = [];
    for (const item of combined) {
      if (this.isRussianBook(item.title, item.author, item.description)) {
        continue;
      }
      const key = item.title.toLowerCase().trim();
      if (!seen.has(key) && item.title) {
        seen.add(key);
        unique.push(item);
      }
      if (unique.length >= 5) break;
    }

    this.cache.set(cacheKey, {
      data: unique,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    return unique;
  }
}

export const googleBooksService = new GoogleBooksService();
