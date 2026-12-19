@fullstack @issue-121
Feature: Strict Vertical Slice Package Boundaries, ESLint Gate, and Read-Only DTO Contracts
  As a platform architect
  I want compiler-enforced package boundaries and ESLint architectural rules in the frontend monorepo alongside package-private persistence entities and read-only DTO Port contracts in the backend
  So that Information Hiding and clean slice decoupling are physically enforced across the entire full-stack platform

  @backend-only @issue-121
  Scenario: Backend vertical slices encapsulate persistence entities and expose only read-only DTO Port contracts
    Given the backend platform vertical slices are inspected
    When checking all persistence entities and cross-slice Port interfaces
    Then every persistence entity should be package-private and never imported across vertical slices
    And every cross-slice Port interface should expose only immutable read-only DTO records or value types

  @ui-only @issue-121
  Scenario: Frontend monorepo enforces workspace package boundaries, DeepReadonly DTO contracts, and ESLint layered rules
    Given the frontend workspace packages are configured under packages/
    When verifying workspace package exports, DeepReadonly DTO contracts, and ESLint boundary rules
    Then every frontend workspace package should expose strict package.json exports entry points
    And the frontend ESLint architectural boundary gate should pass with zero errors
