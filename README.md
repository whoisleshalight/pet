# Portfolio

React + TypeScript + Vite, SCSS Modules, React Router та GSAP.

## Запуск і перевірки

У PowerShell можна використовувати `npm.cmd` замість `npm`.

```sh
npm install
npm run dev
npm run build
npm run lint
npm run check:styles
npm run format:check
npm run format
```

Prettier використовує налаштування з `.prettierrc`. Сторонній WebGL runtime у `src/features/posterScene/reference` виключено з форматування.

## Архітектура

```text
src/
  app/
    App.tsx                    RouterProvider та початкове завантаження
    preloader/                 Початкове завантаження ресурсів
    router/
      applicationRouter.ts     Маршрути та завантаження сторінок
      routeMetadata.ts         Назви сторінок, вигляд шапки та повноекранний режим
      routePaths.ts            Шляхи маршрутів
  layouts/SiteLayout/
    Header/                    Шапка сайту
    Footer/                    Підвал сайту
    SmoothScroll/              ScrollSmoother та відновлення позиції
    PageTransition/            Стилі переходів і керування фокусом
  components/
    ui/                        Container, Section, Image, Select та посилання
    common/                    ErrorScreen, Scrollbar, CursorFollower, LocalClock
    animations/                Спільні функції текстових анімацій
  features/
    cookieConsent/             Згода на cookies та налаштування
    news/                      Дані та зображення новин
    projects/                  Дані та зображення проєктів
    notFound/                  Спільний вигляд відсутніх сторінок і матеріалів
    posterScene/               WebGL-сцена та статичний fallback
    resourceLoading/           Контексти завантаження ресурсів
  pages/                       Сторінки та їхні локальні sections, hooks і assets
  styles/                      Глобальні стилі, токени та функції Sass
```

Секції належать своїм сторінкам. Дані та медіа, які використовують різні сторінки, розміщені у відповідних features. Спільні компоненти не залежать від конкретної сторінки.

## Маршрути

- `/` — головна сторінка.
- `/projects` — каталог проєктів.
- `/projects/:slug` — огляд проєкту.
- `/news` — новини.
- `/news/:slug` — стаття.
- `/contact` — контактна форма та контактні дані.
- `/legal/privacy-policy` та `/legal/terms-of-service` — інформаційні документи.
- Невідомі адреси та відсутні матеріали показують екран 404.

Сторінки завантажуються через `lazy` маршрутів. `SiteLayout` залишається спільним між переходами. `SiteErrorLayout` показує повідомлення про помилку.

Для нової сторінки додайте компонент у `pages`, шлях у `routePaths.ts`, маршрут у `applicationRouter.ts` та метадані у `routeMetadata.ts`. Для внутрішніх переходів використовуйте `Link` або `NavLink` з `viewTransition`.

## Стилі

Компонентні стилі розташовані у `.module.scss` поряд із компонентами. Назви класів — camelCase. Глобальний `styles/index.scss` імпортується у `main.tsx` та містить базові стилі й токени.

Використовуйте `top`, `right`, `bottom`, `left`, `width`, `height`, `margin` та `padding`. Логічні властивості на зразок `inset-inline-start` та `inline-size` не використовуються. `scripts/checkStyles.mjs` перевіряє компіляцію SCSS, фізичні CSS-властивості, camelCase, відсутність `!important` і звернення TypeScript до класів модулів.

Flexbox використовується для звичайних рядків, колонок і центрування. Grid збережено для накладання шарів шапки, композиції Partners та вирівнювання треків Process.

## Анімації та прокрутка

GSAP-плагіни реєструються у `lib/animation.ts`. Анімації працюють через `useGSAP`, мають локальну область та очищають слухачі, observers і timelines. Враховується `prefers-reduced-motion`.

Збережено попередній механізм `createBrowserRouter` та `RouterProvider`, щоб переходи між сторінками й Back/Forward використовували знімки всього viewport. Стилі ефекту містяться у `PageTransition.module.scss`: затемнення попередньої сторінки та відкриття нової знизу за 800 мс.

`ScrollSmoother` працює від 1025px за відсутності reduced motion. Шапка, курсор, годинник і cookieConsent розташовані поза трансформованим контейнером. `RouteScrollRestoration` відновлює позиції Back/Forward та зберігає їх у `sessionStorage`. Нові переходи відкривають початок сторінки; посилання з якорем ведуть до відповідного елемента.

## Контактна форма

Форма працює як локальний фронтенд: обов’язкові поля та Select проходять перевірку, після якої показується повідомлення про заповнення. API та надсилання повідомлень ще не підключені.

## Хостинг

Хостинг має повертати `index.html` для шляхів SPA, які не відповідають статичним файлам. У `wrangler.jsonc` налаштовано `single-page-application` для Cloudflare assets.
