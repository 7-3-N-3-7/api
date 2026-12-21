# EduJournal Live Codebase Map (Auto-genereret)

## OpenAPI 3.1.0 Kontrakt (SSOT)
- Spec: `EduJournal Platform API` (v1)
- Endpoints: **74** REST paths
- Schemas: **75** DTO-kontrakter
- SHA-256: `5b61339fc0658c72…`

## Backend Java 25 / Spring Boot 4.2.1 (8 Vertical Slices)
### AppointmentFeature
- REST: `/api/v1/appointments`
- Controllers: AppointmentController
- Services: TimefoldBookingService, AppointmentService
- Entities: Appointment
- DTO Records: 6
### ClinicFeature
- REST: `/api/v1`
- Controllers: ClinicPlatformController
- Services: ClinicPlatformService
- Entities: ClientProfile, Organisation, ProviderProfile, Service, ClientTherapistHandshake
- DTO Records: 22
### FinanceFeature
- REST: `/api/v1/finance`
- Controllers: FinanceController
- Services: FinanceGitService, FineractClient, KillBillClient, VippsMobilePayOsgiPlugin, FinanceService
- DTO Records: 30
### I18nFeature
- REST: `/api/v1/i18n`
- Controllers: I18nController
- Services: I18nService
- Entities: I18nDictionary
- DTO Records: 9
### JournalFeature
- REST: `/api/v1/journals`
- Controllers: JournalController
- Services: JournalGitService, JournalService
- Entities: JournalEntry, TherapistClinicalNote, TherapistNote
- DTO Records: 10
### ManagementFeature
- REST: `/api/v1/management/kpis`
- Controllers: ManagementController
- Services: ManagementKpiService
- Entities: ManagementKpi
- DTO Records: 1
### PsychotraumatologyFeature
- REST: `/api/v1/psychotraumatology/tests`
- Controllers: PsychotraumatologyController
- Services: PsychotraumatologyService
- Entities: PsychotraumatologyTest
- DTO Records: 2
### UserFeature
- REST: `/api/users`, `/api/v1/users`, `/api/v1/user`, `/api/v1/public`, `/api/v1/secure-data`
- Controllers: UserController, ProfileController, PublicHealthController, SecureDataController
- Services: UserService
- Entities: UserEntity
- DTO Records: 4
### Tværgående Infrastruktur (`com.platform.config`)
- `OpenApiConfig`
- `PlatformCacheService`
- `PlatformEventService`
- `SecurityConfig`

## Frontend TypeScript / React (10 Workspace Slices + ESLint Gate)
### @edujournal/feature-appointment (AppointmentFeature)
- Moduler: 14 interne filer bag `package.json` `"exports"`
- Views: `AppointmentFeatureView`, `BookingFeatureView`
- Hooks: `useAppointmentController()`, `useClinicBookingDirectory()`, `useWeeklyScheduleState()`
- DeepReadonly DTOs: 8 (SSOT via @edujournal/contracts)
### @edujournal/feature-booking (BookingFeature)
- Views: `BookingFeatureView`
- DeepReadonly DTOs: 1 (lokal)
### @edujournal/feature-clinic (ClinicPlatformFeature)
- Views: `ClientConsentAndProfileView`, `ClientMarketplaceView`, `ClientPortalWorkspace`, `ClinicPlatformFeatureView`, `ConnectedPortalWorkspaceShell`
- DeepReadonly DTOs: 14 (SSOT via @edujournal/contracts)
### @edujournal/feature-finance (FinanceFeature)
- Views: `FinanceFeatureView`
- DeepReadonly DTOs: 12 (SSOT via @edujournal/contracts)
### @edujournal/feature-i18n (I18nFeature)
- Views: `CachedI18nProvider`, `I18nFeatureView`, `LanguageSwitcher`
- Hooks: `useI18nCache()`, `useUiLocale()`
- DeepReadonly DTOs: 2 (SSOT via @edujournal/contracts)
### @edujournal/feature-journal (JournalFeature)
- Views: `JournalFeatureView`
- DeepReadonly DTOs: 5 (SSOT via @edujournal/contracts)
### @edujournal/feature-landing (LandingFeature)
- Views: `LandingFeatureView`
- DeepReadonly DTOs: 0 (lokal)
### @edujournal/feature-management (ManagementFeature)
- Views: `ManagementFeatureView`
- DeepReadonly DTOs: 1 (SSOT via @edujournal/contracts)
### @edujournal/feature-psychotraumatology (PsychotraumatologyFeature)
- Views: `PsychotraumatologyFeatureView`
- DeepReadonly DTOs: 1 (SSOT via @edujournal/contracts)
### @edujournal/feature-user (UserFeature)
- Views: `UserFeatureView`
- DeepReadonly DTOs: 2 (SSOT via @edujournal/contracts)

## Fælles BDD Specifikationer (12 filer, 78 scenarier)
- `appointment.feature` — 11 scenarier
- `clinic.feature` — 10 scenarier
- `core_architecture.feature` — 2 scenarier
- `encapsulation_boundaries.feature` — 2 scenarier
- `finance.feature` — 10 scenarier
- `i18n.feature` — 7 scenarier
- `java25_spring_boot4_virtual_threads.feature` — 3 scenarier
- `journal.feature` — 8 scenarier
- `management.feature` — 3 scenarier
- `psychotraumatology.feature` — 5 scenarier
- `generic_sdlc_framework.feature` — 3 scenarier
- `user.feature` — 14 scenarier
