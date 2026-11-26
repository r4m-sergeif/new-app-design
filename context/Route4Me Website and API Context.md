# Route4Me — контекст с сайта и справки для разработчиков

> Источник: route4me.com (главная, меню) и https://integrate.route4me.com (Guides + API Reference). Прочитано 2026-11-20 через Chrome.
> Важно: справка для разработчиков живёт на `integrate.route4me.com`, а не на `developers.route4me.com` (этот хост не резолвится).
> Базовый продуктовый контекст — в `Context for AI.md`. Здесь только дополнения.

## 1. Сайт route4me.com

- Позиционирование на главной: **"Simplify Last Mile Transportation"**, "Industrial Grade Route Planning And Route Optimization Software".
- Публичные метрики на главной: 3B+ miles optimized, 750M+ destinations visited, 30M+ routes planned, 40K+ customers; "10+ years" в last mile.
- Платформа на главной разбита на модули: **Planning & Optimization, Dispatch & Tracking, Driver Efficiency, Business Operations, Customer Experience, Insights**; поверх них **Integrations** (ERP & CRM, OMS & TMS, Telematics). Insights подразделяются на Real-Time / Operational / Strategic.
- Страницы платформы (`/platform/...`): route-optimization-software, route-planning-software, dispatch-and-tracking-software, driver-efficiency, business-operations, customer-experience, mobile-routing-apps, business-analytics, commercial-truck-routing-software, professional-services. Также `/premium-support`.
- Меню: Platform, Solutions, Industries, **For Drivers**, Explore, Customer Success, Get Started.
- Решения по целям: Grow Your Business (сложность), Improve Service, Increase Efficiency, Deploy Now (setup + support), Professional Services.
- Ресурсы: Knowledge Base (support.route4me.com, категории Getting Started / Admins / Route Planners / Dispatchers / Mobile Route Planners / Developers), Training, Case Studies, FAQ, Free Route Planner, блог, eBooks.
- Developers в меню: Route4Me API, Documentation, Software Integrations (`/connect`), Telematics Integrations (`/integrations/telematics`), GitHub (github.com/route4me), Tutorials.
- Case studies по индустриям: Food & Beverage, Rx/Healthcare, Big and Bulky, Property/Facility Services, Business Services, Parcel/Courier.
- Терминология сайта: на сайте часто **"drivers"** там, где в нашем контексте используется "users". Для specs зафиксировать один термин.

## 2. Developer docs — Guides

Разделы: Getting Started, SAML Single Sign-On (Okta SAML, Azure Entra ID SAML), Authentication & Sign-In, Authorization & Permissions.

- Аутентификация REST API: `api_key` в query string; базовый хост `https://api.route4me.com/api.v4/...`.
- Основной сценарий: создать **Optimization Problem** (набор адресов + constraints) → решение даёт один или несколько **Routes**, которые могут повторяться.
- Рекомендация документации: создавать optimization с максимумом destinations, чтобы engine видел всю задачу целиком.
- Адрес задаётся парой lat/lng (самый надёжный способ) или street address. Depot по умолчанию — первый адрес в списке.

## 3. Модель данных API (ключевые сущности и термины)

| API-термин | Смысл |
|---|---|
| **Optimization Problem** | Набор адресов + constraints; результат — routes |
| **Route** | Последовательность адресов для одного vehicle/driver за период |
| **Address / Route Destination** | Остановка в route (`route_destination_id`); есть `is_depot` |
| **Member** | Пользователь (`member_id`); в UI это "user"/"driver" |
| **Driver / Vehicle** | `driver_id`, `vehicle_id` отдельные сущности |
| **Order** | Заказ (parent order для адреса), есть Custom Fields |
| **Customer** | Клиент/получатель |
| **Address Book** | Contacts, Groups (rules, sort), Clusters, Temporal Access |
| **Location / Location Type** | Локации, heatmaps, territories с counts |
| **Facility / Facility Type** | Facilities + custom data, назначение routes на facilities |
| **Territory / Avoidance Zone** | Зоны территорий и зоны, которых надо избегать |
| **Optimization Profile** | Сохранённые настройки оптимизации (CRUD + bulk) |
| **Vehicle Profile / Capacity Profile** | Профили vehicle и вместимости |
| **Telematics Connection** | Подключения telematics-провайдеров |

## 4. API Reference — поверхность по доменам

- **Optimizations:** Create, List, Delete, Re-run; Optimization Profiles (CRUD, search, bulk update/delete, template).
- **Routes:** List, Directions, Create Master Route, Get Info, Update; Deliver Destination Inventory (в т.ч. по barcode); Last Scheduled Route (по member / vehicle); Preview Route Assignment; Bulk: Update Routes, Assign Routes to Facilities, Delete by Filters; Rating; Route Settings; **Find Best Insertion Positions** (sync/async — вставка нового stop в существующие routes).
- **Orders:** List, List Archive, Create, Update, History (full/simple); Order Custom Fields (CRUD).
- **Addresses (Address Book):** List/Search (в т.ч. paginated), Clusters, Find, Create/Update/Delete (одиночные, bulk, async, по Selected Areas), Custom Fields, Depots; Groups (CRUD, sort, filtering по правилам/ID/кластеры); Temporal Access (async).
- **Locations:** Clustered Locations, Location Heatmap, Service-Time Heatmap, Territories with Location Counts; Location Types (CRUD).
- **Geocoding:** Forward, Reverse, Bulk.
- **Customers:** List, Create, Get, Update, Delete; Register Account Owner.
- **Users/Members:** Create, List (paginated), Current Member Info, Get/Update/Delete, Template, Bulk create, Member Territories, Modification History, Member Configuration Settings (CRUD + bulk), Telematics Connections.
- **Facilities:** List/Get/Update/Delete, Custom Data (+bulk), Facility Types.
- **Vehicles:** CRUD, search, paginated list, Temporary Vehicle, bulk (deactivate/update/restore/delete), Latest Vehicle Locations, Vehicle Track, Profile by license plate, Sync Pending Vehicle, Confirmation tracking, Execute Order; Capacity Profiles; Vehicle Profiles (CRUD, по code).

## 5. Optimization parameters (из Create Optimization)

- **Состояния optimization:** New 0, Initial 1, MatrixProcessing 2, Optimizing 3, Optimized 4, Error 5, ComputingDirections 6, InQueue 7.
- **Алгоритмы (`algorithm_type`):** TSP, VRP, CVRP_TW_SD, CVRP_TW_MD, TSP_TW, TSP_TW_CR, BBCVRP, ADVANCED_CVRP_TW, ALG_NONE, ALG_LEGACY_DISTRIBUTED. Engine: 1 RVRP, 2 NVRP (default).
- **Metric:** Euclidean, Manhattan, Geodesic, Matrix (default в примере), Exact 2D.
- **Цель направлений (`optimize`):** Distance, Time, timeWithTraffic (влияет на directions, не на sequencing).
- **Режимы движения (`travel_mode`):** Driving, Walking, Bicycling, а также Trucking (с truck-параметрами).
- **Avoid:** Highways, Tolls, minimizeHighways, minimizeTolls, ferries, avoidance zones.
- **Время:** `route_date`, `route_time` (старт, default 07:00), `route_max_duration` (default 24h), `first_drive_then_wait_between_stops`, `is_dynamic_start_time`, time windows (`time_window_start/end` + второе окно `_2`), `ignore_tw`, service `time`, `route_time_multiplier`, `route_service_time_multiplier` (slowdowns).
- **Capacity/нагрузка:** `vehicle_capacity`, max cargo weight/volume, `vehicle_max_distance_mi`, `subtour_max_revenue`, `min/max_tour_size`; на адресе: weight, cube, pieces, cost, revenue, priority (0 — наивысший).
- **Quality (`optimization_quality`):** 1 быстро, 2 красивее на карте, 3 кратчайшие/быстрейшие.
- **Повороты:** U-turn / left / right turn (allow, forbid, multi-approach).
- **Trucking:** высота, ширина, длина, вес, оси, прицеп, hazardous goods, toll usage, ferries, highway only, LCV, borders, side street adherence, типы (18wheeler, van, cement_mixer, waste_disposal, tree_cutting, livestock_carrier и др.).
- **Advanced:** bundling адресов, advanced_constraints (max capacity/cargo volume, available time windows, **driver tags/skills**, список доступных member IDs), `required_skills` на адресе, pickup/dropoff пары и `joint`.
- **Stop types (`address_stop_type`):** DELIVERY, PICKUP, BREAK, MEETUP, SERVICE, VISIT, DRIVEBY.

## 6. Execution, proof и notes (из схемы адреса)

- Статусы выполнения: `is_visited` (кнопка Visited), `is_departed` (Departed) + timestamps и координаты; geofence-detected visited/departed/service time (автоматическое определение).
- Нарушения time window: `timeframe_violation_state/time/rate`.
- Tracking: `tracking_number` для получателя, `channel_name`.
- Контакт получателя: first/last name, email, phone; ссылки на order/invoice/PO/reference number, `custom_fields`.
- **Notes:** текст + вложение (фото/файл: DRIVER_IMG, VEHICLE_IMG, ADDRESS_IMG, файлы), lat/lng, device type, `activity_type` (pickup, dropoff, noanswer, notfound, notpaid, paid, wrongdelivery, notpresent, service_rendered, parts_missing, follow_up, left_information, scheduled_product_demo, no_opportunity, other и др.), custom note types.
- Route-level: `approved_for_execution`, dispatched timestamp, planned/actual duration и distance, driving/idling/working time, deviation count, route cost/revenue/net revenue per distance unit, mpg/gas price, demand stats (initial/remaining/delivered/picked).

## 7. Терминологические расхождения (UI ↔ сайт ↔ API)

- **Destination / Address / Stop / Route Destination / Location** — в API это "address" (`route_destination_id`); "location" в API — отдельная сущность (Location Types, heatmaps).
- **User / Driver / Member** — API `member`; `driver` — отдельная сущность рядом с `vehicle`.
- **Optimization vs Route** — в API optimization problem порождает routes; в UI термины могут объединяться.
- **Facility** присутствует в API (route assignment на facilities) — проверить, есть ли соответствующий экран в приложении.
- **Order vs Address** — order может быть parent у address (`order_id`); для specs решать, о чём идёт речь.
- **Proof of Delivery/Visit/Service** в API выражаются через notes (activity types + вложения) и visited/departed статусы.
- Отдельный фича-слой в API, который может не иметь явного UI-термина: Optimization Profiles, Vehicle/Capacity Profiles, Temporal Access, Address Clusters, Member Configuration Settings, Find Best Insertion Positions.

## 8. Не прочитано (следующие шаги)

- Страницы платформы на сайте (`/platform/...`), Solutions, Industries, For Drivers, цены и планы.
- Knowledge Base (support.route4me.com), особенно категории Admins, Route Planners, Dispatchers, Mobile Route Planners — там описаны реальные экраны и функции приложения.
- Разделы API Reference: Webhooks/Tracking/Telematics (подробности), Territories, Avoidance Zones — в оглавлении не найдены под этими названиями, нужна проверка.
- Page `/docs/authorization-permissions` (роли и права) — содержимое не читалось.
