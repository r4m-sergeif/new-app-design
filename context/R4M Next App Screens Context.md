# R4M Next — экраны и функциональность мобильного приложения

> Источник: локальный прототип `http://localhost:5185` (контейнер `r4m-next`, файл `r4m-next.html`), 11 бордов, 118 экранов + дизайн-система. Снято 2026-11-20.
> Это мобильное приложение для **user/driver** (в UI он "You", "Crew of 4"). Данные прототипа — демо: маршрут "New York Last Mile Route 0001", 15 destinations, клиент Sam Okafor.
> Тот же продукт опубликован как artifact "R4M Next" (https://claude.ai/artifact/54DCpcuF3ta9Kn7RBfoRJa), содержимое artifact отдельно не сверялось.

## Борды (экранов)

Proof of Delivery (16) · Destinations (7) · Assets (5) · Main Menu (7) · Route Tools (16) · Route Editing (17) · Navigation States (5) · Settings (17) · Sign In (7) · Locations & Help (10) · Dark & Classic (11).

## 1. Proof of Delivery — основной flow (16)

My Routes — Empty → New Route Settings → Add Address → Destination Detail → Destination (Selected) → Route Overview — Planned → My Routes — Started → Route Overview — Started → Destination Card → Navigation App Picker → Navigation → Route Overview — Running Late → Route Actions → Destination Actions → End Route → Route Ended.

- **My Routes:** календарь недели/месяца, список маршрутов дня, empty state с тремя шагами (Add destinations → Set the start time → Plan the route), кнопка **Plan New Route**. Бесплатные маршруты удаляются через 7 дней (Expires in 7 days).
- **New Route Settings:** Route Name, Starts (дата/время), **Enable Optimization**, **Route End** (End Anywhere / Round Trip), **Lock Last Destination**, **Split into Multiple Routes** (система может разбить на несколько routes), Create Route.
- **Add Address:** Use Current Location, Import Addresses (spreadsheet, contacts или photo), Suggestions (поиск), голосовой ввод, скан адреса с этикетки.
- **Destination Detail:** Adjust Pin, Address 2, Alias, Phone, **Service Category** (Delivery / Pickup / Service), **Service Time** (default 5 min), Add Next Destination / Go to Route.
- **Destinations List:** 15 stops, Start-точка, у каждого stop тип (Delivery/Pickup), service time, ETA, time window; кнопка **Hold to Plan Route** (удержание = оптимизация порядка; пока не оптимизировано: "Order is not optimized yet").
- **Route Overview — Planned:** карта с пинами, Destinations / Distance / Duration (15 / 17 mi / 3h 40m), **Crew of 4** (аватары команды), Edit, **Start Route**.
- **Route Overview — Started / Running Late:** прогресс "3 of 15 visited", "Finish about 12:40 PM · on plan" либо "+12 min · finish 12:52 PM"; **Next stop** (адрес, ETA, имя клиента, число pieces, time window, instructions "Leave with the doorman if no answer"), кнопки **Navigate** / **Arrived**; списки Upcoming и Visited. При опоздании ETA всем следующим stops сдвигаются, есть **Share ETA** ("ETA sent to <клиент>", Undo).
- **Navigation App Picker / Navigation:** выбор навигатора (Route4Me In-App Navigation, внешние приложения), turn-by-turn.
- **Route Actions / Destination Actions / End Route / Route Ended:** действия над маршрутом и stop; завершение (в т.ч. досрочное — "Route Ended Early", Completed / Pending / Failed, Route time, Distance); Route Ended: View Route, Done, Resume, Duplicate.

## 2. Destinations — выполнение stop и proof (7)

Destinations List · **POD Tasks** · Signature Name · Delivery Code · Proof Photo · Can't Complete · Scan Label.

- Экран "At the door": Arrived-время, адрес, клиент, Order ID, Receipt ID, **Unload Items** (3 pieces for this stop).
- **Required Tasks** (список обязательных задач): Proof of Delivery Photo, Scan Package Label, Signature (+ имя), Delivery code. Выполнение отмечается "Required / 1 photo attached".
- **Can't Complete** — причина невыполнения stop (Failed), выбор статуса "Arrived · Set Status".
- Варианты места оставления (Front Door, Back Door, Lockbox), Recipient Name.

## 3. Assets — оборудование/активы на stop (5)

Destination Assets · Asset Detail · Scan Asset · Scan Matched · Wrong Asset.

- Список assets на текущем stop: **To drop off / To pick up** (например Trailer 426, Container 118), прогресс "1 of 3 done".
- Asset Detail: тип, место сдачи (Door 12), "On your vehicle since…", Label Code, Serial Number, фото.
- **Scan Asset** (штрихкод/QR или ввод кода), **Scan Matched** с чеклистом до подтверждения (Seal intact, No new damage), **Wrong Asset** ("Not for this destination", "Expected at Yard B-04"), опция Unknown asset.

## 4. Main Menu — навигация (7)

Side Menu · My Routes — Month · My Routes — Day with Route · Menu A (Today with Tab Bar / Routes Tab / You Tab) · Menu B (Account Hub).

- Два варианта IA: **A** — tab bar (Today / Routes / You), **B** — account hub (WORK: My Routes, Locations; APP: Settings, Help, Share Feedback). Guest-режим: "Sign in to sync routes, places and proof of delivery across devices."
- My Routes — Month/Day: календарь, карточка маршрута (время, статус "Ended early", 3 completed / 12 pending, 15 stops, Expires in N days), **View All Routes**, **Select day**.

## 5. Route Tools (16)

Route Details (General / Distance & Duration / Utilization / Financial) · Ended Route — More · **Search in Route** (+Results, No Results) · **Duplicate Route** · **Resume Route Now?** · Route Copied · Route Resumed · Destination Info (Order / Visit Details) · Next Destination (2/2) · Route Sheet — Expanded.

- **Route Details** — вкладки Overview / Distance / Load / Money: STOPS/COMPLETED/PENDING, timeline (Created…), Planned vs Driven distance, On route time, **Pieces delivered %** (Planned/Delivered/Left at end), weight, **Cost / Revenue / Collected %**.
- **Search in Route:** по Address, Customer, Order ID; только внутри текущего маршрута.
- **Destination Info:** вкладки Order (Customer, Phone, Order ID, Receipt ID) и Visit (Arrival/Departure planned vs predicted, on plan).
- Duplicate / Resume завершённого маршрута; Route Sheet — раскрываемая нижняя панель.

## 6. Route Editing (17)

Edit Route (drag-and-drop reorder; **delivered stops locked**) · Edit Route — Menu · Import Addresses · **Re-optimize — Planning** · Delete Route? · Edit Route — Saved · **Route Settings** (+Start Date/Time Picker) · Map Hint — Long Press (добавление pin долгим нажатием) · Voice Address Input · Scan Address (+Mode: Manual/auto) · **Destination Menu** (Move After…/Move To Sequence No., Delete Destination?) · Start Point Menu.

## 7. Navigation States (5)

Live Map (скорость, лимит, ETA, "Finish about…", End) · Muted (Sound off) · Free Pan (Pan map) · Route Overview (next stop, "N stops left", время до next stop) · Exit Navigation?. Используется карта Google (©2026 Google).

## 8. Settings (17)

- **Settings:** профиль (Guest, "Mobile Free plan"), Appearance: **Theme** (System/Light/Dark), **Units** (Miles/Kilometers), **Language**, **Map Type**, **Clustering Threshold**.
- **Default Route Settings:** Service Time (default 0h 05m), Route End, Optimization on/off — применяются к каждому новому маршруту.
- **Navigation Settings:** Navigation App (Route4Me по умолчанию), Mode (Continuous), Color Scheme, Show Speed Limit, Live Traffic.

## 9. Sign In (7)

Sign-in Options: **Continue with Google / Microsoft / SSO**, email → Email — Invalid/Filled → Sign in with Password (Show, Forgot password?) · Password — Empty · **Single Sign-on** (work email → страница SSO компании) · **Forgot Password** (Send Reset Link). Подпись "Pick the account your company uses with Route4Me".

## 10. Locations & Help (10)

- **Locations:** сохранённые клиенты/места (контакты) — Empty, Add Contact (Map / Search / Picked: Pin location, Use This Spot/Address), Contact Details (Name, Phone, Email, **Group**, Save Location), Locations Map; "Save customers once and add them to any route in a tap."
- **Help:** Guides, Live Chat (Customer Success, "usually replies in 2 min"), Call us; **Share Feedback** (темы: Planning routes, Navigation, Proof of delivery, Dispatching…), Thank You.

## 11. Dark & Classic (11)

Тёмная тема для Side Menu, My Routes, Day, Destination, Destination Map, Route, Destinations; **Classic Route View** (старый вид: список + Destination Menu, End Route?, Route Ended) — вариант для сравнения/совместимости.

## Дизайн-система (из прототипа)

- Шрифт Open Sans; размеры: caption 13, small 15, body 17, title 20, headline 26, display 32.
- Цвета: primary `#333e94`, action (зелёный CTA) `#80bf00`, pin/warning `#ff6400`, route `#3f7fe8`, route-done `#b9c3dc`, danger `#d64f4f`, success `#80bf00`, nav-bg `#1e2b48`, text-1 `#1e2b48`.
- Размеры: button 56, chip 40, control radius 16, card radius 22, sheet radius 30, gutter 20.
- Компоненты: Buttons (Navigate, Arrived, Done, End Route, Not now, Save, Cancel), Controls (сегменты Upcoming/Visited/All, chips Front Door/Back Door/Lockbox, статусы Live / Done / +12 min / Failed), Lists (stop cards с ETA и time window), Required tasks, Route toasts ("Route saved", "Running late", "ETA sent… Undo").
- Есть пресеты цветовых тем (Route, Ocean, Forest, Cobalt, Sky) и экспорт CSS/JSON.

## Терминология прототипа vs API/сайт

- В приложении: **destination / stop** (адреса в списках), **route**, **crew**, **pieces**, **service time**, **time window**, **Order ID / Receipt ID**, **assets** (Trailer, Container), **Locations** (сохранённые клиенты/места).
- В API это `address` / `route_destination_id`, `member`, `pieces`, `time` (service time), `time_window_start/end`, `order_id`, **Facility / Location Type**; "Locations" приложения ближе к **Address Book contacts**.
- Proof of Delivery в приложении = **Required Tasks** (photo, signature, delivery code, scan label) + Can't Complete; в API отражается через notes (activity types и вложения) и visited/departed.
- В прототипе нет экранов dispatch/админки — это driver-приложение. Web-часть (planner, dispatcher, analytics) в этом источнике не описана.

## Не покрыто

- Содержимое artifact "R4M Next" не сверялось с локальной версией (возможны расхождения по датам обновления: artifact — 2026-11-19, `r4m-next.html` — 2026-11-19).
- Другие прототипы на локальных портах (5180–5184, 5173: fueling, change email, route assets, mobile-app-v1, tablet landscape) не открывались.
- Knowledge Base `support.route4me.com` пока не прочитана.
