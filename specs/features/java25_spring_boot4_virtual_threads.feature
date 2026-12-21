@backend-only @issue-125
Feature: Java 25 LTS, Spring Boot 4.2.1 (Jakarta EE 11), Virtual Threads, and Bounded HikariCP Connection Pooling
  As a platform architect
  I want to upgrade the backend toolchain, CI pipelines, and Dockerfiles to Java 25 LTS and Spring Boot 4.2.1 (Jakarta EE 11) with Virtual Threads enabled and HikariCP connection pools explicitly bounded below PostgreSQL max_connections
  So that high-concurrency I/O scales cleanly on virtual threads without shifting the bottleneck to PostgreSQL while maintaining 100% BDD and JaCoCo verification gates

  @backend-only @issue-125
  Scenario: Maven, CI workflows, Dockerfiles, and runtime enforce Java 25 LTS and Spring Boot 4.2.1 on Jakarta EE 11
    Given the backend Maven build, CI workflows, and Dockerfile are inspected
    When verifying the platform Java, Spring Boot, and Jakarta EE runtime baselines
    Then Maven, CI pipelines, and Dockerfiles should all target Java 25 and Spring Boot 4.2.1
    And the active backend runtime should run on Java 25 with Spring Boot 4.2 and Jakarta EE 11 specifications

  @backend-only @issue-125
  Scenario: Virtual Threads are enabled with Open-in-View disabled and HikariCP bounded below PostgreSQL max_connections
    Given the backend concurrency and database connection pool configuration is loaded
    When inspecting Virtual Threads execution, JPA open-in-view, and HikariCP pool limits against production PostgreSQL max_connections
    Then Spring Virtual Threads should be enabled and execute tasks on virtual threads
    And JPA open-in-view should be disabled and HikariCP maximum pool size should be bounded safely below PostgreSQL max_connections with fast connection timeout and leak detection

  @backend-only @issue-125
  Scenario: All JGit journal and finance operations persist to real Git branches with bare-safe atomic commits, branch isolation, and Virtual Thread safety
    Given the JGit journal and finance repositories are initialized
    When committing journal entries across multiple branches and recording financial vouchers under concurrent Virtual Threads
    Then real Git branch refs under refs/heads/ should exist for every journal branch, the general ledger, and each client finance ledger
    And commits on separate Git branches should be isolated with atomic RefUpdate durability, fsync enabled, and safe concurrent reads and writes
