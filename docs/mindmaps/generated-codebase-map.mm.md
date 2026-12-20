# EduJournal Live Codebase Map (Auto-genereret)

## OpenAPI 3.0.1 Kontrakt (SSOT)
- Spec: `EduJournal Platform API` (v1)
- Endpoints: **74** REST paths
- Schemas: **75** DTO-kontrakter
- SHA-256: `4eb9e593b848ddc0…`

## Backend Java 17 (8 Vertical Slices)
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

## Frontend TypeScript / React (10 Slices)
### AppointmentFeature
- Moduler: 14 filer
- Views: `AppointmentFeatureView`, `BookingFeatureView`
- Hooks: `useAppointmentController()`, `useClinicBookingDirectory()`, `useWeeklyScheduleState()`
- OpenAPI DTOs: 8 (SSOT-bundet)
### BookingFeature
- Views: `BookingFeatureView`
- OpenAPI DTOs: 1 (lokal)
### ClinicPlatformFeature
- Views: `ClientConsentAndProfileView`, `ClientMarketplaceView`, `ClientPortalWorkspace`, `ClinicPlatformFeatureView`, `ConnectedPortalWorkspaceShell`
- OpenAPI DTOs: 14 (SSOT-bundet)
### FinanceFeature
- Views: `FinanceFeatureView`
- OpenAPI DTOs: 12 (SSOT-bundet)
### I18nFeature
- Views: `CachedI18nProvider`, `I18nFeatureView`, `LanguageSwitcher`
- Hooks: `useI18nCache()`, `useUiLocale()`
- OpenAPI DTOs: 2 (SSOT-bundet)
### JournalFeature
- Views: `JournalFeatureView`
- OpenAPI DTOs: 5 (SSOT-bundet)
### LandingFeature
- Views: `LandingFeatureView`
- OpenAPI DTOs: 0 (lokal)
### ManagementFeature
- Views: `ManagementFeatureView`
- OpenAPI DTOs: 1 (SSOT-bundet)
### PsychotraumatologyFeature
- Views: `PsychotraumatologyFeatureView`
- OpenAPI DTOs: 1 (SSOT-bundet)
### UserFeature
- Views: `UserFeatureView`
- OpenAPI DTOs: 2 (SSOT-bundet)

## Fælles BDD Specifikationer (10 filer, 73 scenarier)
- `appointment.feature` — 11 scenarier
- `clinic.feature` — 10 scenarier
- `core_architecture.feature` — 2 scenarier
- `finance.feature` — 10 scenarier
- `i18n.feature` — 7 scenarier
- `journal.feature` — 8 scenarier
- `management.feature` — 3 scenarier
- `psychotraumatology.feature` — 5 scenarier
- `generic_sdlc_framework.feature` — 3 scenarier
- `user.feature` — 14 scenarier
