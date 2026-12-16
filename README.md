# ArtFrame · Конфигуратор каркасного дома

Одностраничный демонстрационный проект для Казани и Татарстана. Все изображения, логотипы и шрифт находятся в проекте. Сборка, npm, ключи API и серверная часть не нужны.

## Быстрый запуск

- Локально откройте `index.html` в браузере. Оставьте папку `assets`, `styles.css` и `script.js` рядом с ним.
- Для GitHub Pages распакуйте архив в корень репозитория, сохраните структуру папок и включите публикацию из этой папки в настройках Pages. В корне публикуемой папки должен находиться `index.html`.
- Для показа клиенту без распаковки есть отдельный файл `ArtFrame-Demo.html`. В нём встроены исходные изображения, скрипт, стили и шрифт. Он самостоятельный, изменения в исходниках автоматически в него не попадут.

## Как показать демо за 30 секунд

1. Нажмите «Создать свой дом» и выберите проект 4. Его площадь 95,7 м², в доме две спальни. Откройте планировку и увеличьте её.
2. Перейдите к «Фасаду». Выберите комбинированную отделку и коричневую кровлю. Меняется только условная SVG-схема.
3. Перейдите к «Пакету», выберите предчистовую отделку. В «Опциях» добавьте террасу. Инженерные коммуникации уже учтены. Сумма составит 95,7 × 45 000 + 250 000 = 4 556 500 ₽.
4. Нажмите «К итогу». Скопируйте конфигурацию или откройте форму сметы. В режиме «Индивидуальный проект» дополнительно доступен подбор площади, количества спален и этажности.

## Что согласовать с ArtFrame

Все приведённые цены и наборы работ условны. Демо показывает принцип подбора и не содержит действующих расценок компании. Все числовые параметры и описания редактируются в объекте `CONFIG` в начале `script.js`.

| Пакет | Ставка за м² | Какие опции уже учтены в демо |
| --- | ---: | --- |
| Тепловой контур | 35 000 ₽ | Базовый состав без дополнительных опций |
| Предчистовая отделка | 45 000 ₽ | Инженерные коммуникации |
| Под ключ | 60 000 ₽ | Инженерные коммуникации и внутренняя отделка |

- `packages` содержит стоимость метра, текст карточки и массив идентификаторов `included`. Состав пакетов выбран для демонстрации. Позиции из `included` блокируются в списке пожеланий и повторно не оплачиваются.
- `options` содержит цены сверх пакета. Терраса стоит 250 000 ₽, панорамное остекление 180 000 ₽, дополнительное утепление 120 000 ₽, коммуникации 450 000 ₽. Отдельная цена внутренней отделки отсутствует. Значение `price: null` выводит пометку «По запросу» и исключает позицию из суммы. После согласования замените `null` на цену в рублях.
- `calculate()` умножает площадь на ставку, округляет до рубля и добавляет выбранные платные опции. Фасад, цвет кровли и этажность цену в демо не меняют. Терраса на шагах 2 и 5 — один параметр. Выбор включённой опции запоминается при смене пакета, если пользователь ранее отметил её отдельно.
- `projects` содержит только проверенные характеристики. Количество фотографий и планов задаётся в `photos` и `plans`. Номер дома в названии файла соответствует номеру в портфолио.
- `defaults` задаёт начальную конфигурацию и значения сброса. Для первого просмотра выбран проект 5 и тепловой контур. Индивидуальный режим начинается со 110 м² и трёх спален.
- На фото виден построенный дом. Изображённые детали не определяют состав демонстрационного пакета. Схема иллюстрирует цвет, этажность, остекление и террасу. Это условная модель без привязки к габаритам и реальному плану. Для проекта 8 в галерее нет чертежа, поэтому вкладка с планировкой скрыта.

## Конфиденциальность и управление

Демо не отправляет формы и не подключает аналитику. В `localStorage` под ключом `artframe.house.v1` остаются только параметры дома и номер шага. При запрете хранения или повреждении сохранённых данных расчёт работает с доступными значениями. Поля формы очищаются при закрытии или успешной проверке. Кнопка копирования переносит только характеристики и расчёт. Телефон и ссылка на сайт в подвале открывают внешние приложения по явному действию посетителя.

Управлять страницей можно клавишами Tab, Enter и Пробел. Escape закрывает окно, меню или подсказку. В галерее есть свайп и кнопки, в увеличенном просмотре также работают стрелки. Плюс увеличивает изображение для чтения размеров. При включённом в системе сокращении движения анимации отключаются.

## Проверки

Проверено в Chrome через Playwright с временным сервером на 127.0.0.1, без отправки данных в ArtFrame. Основные размеры — 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844 и 360 × 800 пикселей. Проверены карточки, все фото и планы, фильтры, границы площади, варианты фасада и кровли, пакеты, опции, смета, сброс, восстановление после перезагрузки, копирование, меню и обе формы. Проверены также локальный запуск и автономный файл. На устройствах iOS и Android вне эмуляции проверка не проводилась.

## Источники и права

[Главная ArtFrame](https://artframedom.ru/) содержит логотип, форму первичного подбора и контакты. Сведения о компании взяты из [раздела «О компании» на главной](https://artframedom.ru/#about), поскольку отдельный адрес `/o-kompanii` при проверке вернул 404. Также изучены [каталог](https://artframedom.ru/catalog) и [портфолио](https://artframedom.ru/portfolio). Дата проверки — 16 декабря 2026 г.

| Карточка ArtFrame | Площадь | Спальни | Этажей | Планов в демо |
| --- | ---: | ---: | ---: | ---: |
| [Проект 1](https://artframedom.ru/portfolio/proekt1) | 128 м² | 4 | 2 | 2 |
| [Проект 4](https://artframedom.ru/portfolio/proekt4) | 95,7 м² | 2 | 1 | 1 |
| [Проект 5](https://artframedom.ru/portfolio/proekt5) | 143 м² | 3 | 1 | 1 |
| [Проект 7](https://artframedom.ru/portfolio/proekt10) | 92 м² | 2 | 1 | 1 |
| [Проект 8](https://artframedom.ru/portfolio/proekt11) | 59,5 м² | 1 | 1 | 0 |

В портфолио ссылки на проекты 7 и 8 ведут на адреса с окончаниями `proekt10` и `proekt11`. Для подписей использованы названия в содержимом карточек. В каталоге файлы `card-N-1.webp` — уменьшенные копии первых фотографий соответствующих домов. Права на фирменные материалы и фотографии принадлежат их правообладателям. Перед публичным размещением согласуйте использование этих материалов с компанией.

Фирменные материалы и шрифт

- [Цветной логотип](https://static.tildacdn.com/tila3638-6530-4830-a334-333266323636/Group_12.svg)
- [Светлый логотип](https://static.tildacdn.com/tila6565-3962-4433-a530-616135313336/photo.svg)
- [Знак сайта](https://static.tildacdn.com/tila3436-6639-4536-b930-303838353932/favicon.svg)
- [Manrope Variable](https://github.com/google/fonts/tree/main/ofl/manrope) по лицензии [SIL Open Font License 1.1](assets/fonts/OFL.txt)

<details>
<summary>Оригиналы фото и планировок с сайта ArtFrame</summary>

- [house-1-1.webp](https://static.tildacdn.com/tild3762-3163-4564-a336-653838393930/_1_01.jpg)
- [house-1-2.webp](https://static.tildacdn.com/tild6638-3063-4433-a666-376338383266/_1_02.jpg)
- [plan-1-1.webp](https://static.tildacdn.com/tild6365-3730-4464-b663-363731613663/_1_09.jpg)
- [plan-1-2.webp](https://static.tildacdn.com/tild3131-6565-4237-a566-636434666466/_1_10.jpg)
- [house-4-1.webp](https://static.tildacdn.com/tild3234-6562-4438-b361-343830303230/_4_01.jpg)
- [house-4-2.webp](https://static.tildacdn.com/tild3839-3139-4266-a663-643763616634/_4_02.jpg)
- [house-4-3.webp](https://static.tildacdn.com/tild3963-6662-4731-a564-316164306230/_4_05.jpg)
- [plan-4-1.webp](https://static.tildacdn.com/tild3562-6539-4366-b838-623366326461/_4_06.jpg)
- [house-5-1.webp](https://static.tildacdn.com/tild3635-3362-4363-a534-616361323365/_5_01.jpg)
- [house-5-2.webp](https://static.tildacdn.com/tild3737-6232-4663-a631-316364306664/_5_02.jpg)
- [house-5-3.webp](https://static.tildacdn.com/tild3033-6537-4463-a264-633561653862/_5_03.jpg)
- [plan-5-1.webp](https://static.tildacdn.com/tild3738-6334-4263-b331-323062363938/_5_07.jpg)
- [house-7-1.webp](https://static.tildacdn.com/tild3138-3763-4337-a563-666462653364/_10_03.jpg)
- [house-7-2.webp](https://static.tildacdn.com/tild3630-6234-4133-b631-333961333734/_10_02.jpg)
- [house-7-3.webp](https://static.tildacdn.com/tild3938-3565-4630-a563-303837623534/_10_01.jpg)
- [plan-7-1.webp](https://static.tildacdn.com/tild6461-3832-4464-b934-633661396637/_10_09.jpg)
- [house-8-1.webp](https://static.tildacdn.com/tild6139-6564-4964-b330-653365343535/_11_01.jpg)
- [house-8-2.webp](https://static.tildacdn.com/tild3266-3862-4039-a639-613635393239/_11_02.jpg)
- [house-8-3.webp](https://static.tildacdn.com/tild3330-3362-4564-a132-306633313236/_11_03.jpg)
- [family.webp](https://static.tildacdn.com/tila3537-3661-4936-b133-666332656632/ArtFrame_Hero_2752x1.jpg)

</details>

## Визуализация обложки

Файл [assets/images/hero.webp](assets/images/hero.webp) создан встроенным ImageGen для этого демо. На странице он помечен «Концепт дома». Изображение не относится к портфолио построенных домов. Схема отделки и линейные иконки созданы в SVG.

<details>
<summary>Промпт для обложки</summary>

Use case: photorealistic-natural. A very wide, cinematic 2.25:1 panoramic exterior architectural photograph for a premium timber home company. Edge to edge photograph only. In lush late-summer woodland at the very last golden hour, a striking, sophisticated, newly built Scandinavian single storey timber frame modern barnhouse with dramatic peaked gable, charcoal anthracite standing seam metal pitched roof and black edges, warm honey oak vertical timber cladding illuminated by low raking sunlight, dark narrow metal window frames, soaring floor-to-ceiling panoramic gable glazing revealing a welcoming softly lit high ceiling living space with linen curtains, pendant light, sofa and books. Broad cedar deck and two simple stylish outdoor armchairs, two steps to landscaped wild ornamental grasses, ferns, boulders and mown lawn in foreground. The house has a long lower side wing with large windows and hints of charcoal wood, extending to the right. Tall slender mature Scots pines all around and behind, some soft luminous sky near center, rich forest greens, warmth and realism, feel of a private peaceful retreat in Tatarstan. Camera outdoors human eye level looking from the garden at an oblique 3/4 angle, 32mm architectural tilt-shift lens, straight verticals. Composition is crucial: house is LARGE in the RIGHT 60% of the frame only, its front triangular roof apex at 70% x, 20% y, deck at 77% y, show the whole gable. The left 40% is quiet, deeply shaded, dark green pine forest with delicate tree trunks and undergrowth, a natural dark area for later copy with no house or bright highlights there. Full, legible building and terrace details on right side. Fine tactile grain and material detail, photoreal editorial architecture magazine photography, balanced light, natural muted colours with golden accents, gentle dappled sun, beautiful, expensive, lived-in. Avoid oversaturation, HDR, black shadows over the building, artificial render quality, ski chalet, steep A-frame, high rise, roads, people, vehicles, lights in trees, swimming pool, lens flare. Absolutely no text, symbols, branding, watermark, UI or graphic elements. Render high resolution ultrawide landscape.

</details>
