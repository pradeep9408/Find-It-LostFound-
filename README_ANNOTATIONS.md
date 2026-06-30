# Campus Lost & Found Platform - Annotations & Libraries Guide

This document explains the technical components, libraries, and Java annotations used in this project, written to be easy to understand for beginners.

---

## 1. Spring Framework & Spring Boot Annotations

*   **`@SpringBootApplication`** *(in LostfoundApplication.java)*:
    Marks this class as the starting point of the Spring Boot application. It enables auto-configuration, component scanning, and allows Spring to set up the application context automatically.
*   **`@Configuration`** *(in SecurityConfig.java)*:
    Tells Spring that this class contains configuration settings. Spring will read this class to set up application beans.
*   **`@Bean`** *(in SecurityConfig.java)*:
    Applied to methods inside a `@Configuration` class. Tells Spring to manage the object returned by the method as a Spring Bean (making it available for injection elsewhere in the application).
*   **`@Component`** *(in JwtAuthenticationFilter.java)*:
    Marks a class as a general-purpose Spring-managed component (bean). Spring will detect this class automatically during component scanning.
*   **`@Service`** *(in Service implementation classes)*:
    A specialized version of `@Component` used to mark class files that hold business logic or service logic.
*   **`@RestController`** *(in Controller classes)*:
    Marks a class as a web controller where every method returns data (like JSON) directly, instead of rendering an HTML page template. It combines `@Controller` and `@ResponseBody`.
*   **`@RequestMapping`**:
    Specifies the base URL path prefix for all endpoints defined in a controller class (e.g. `@RequestMapping("/api/auth")`).
*   **`@PostMapping`** / **`@GetMapping`** / **`@PutMapping`** / **`@DeleteMapping`**:
    Maps incoming HTTP POST, GET, PUT, or DELETE requests to specific Java methods (e.g. `@PostMapping("/login")`).
*   **`@RequestBody`**:
    Tells Spring to convert the incoming JSON request body from the HTTP request into a Java object.
*   **`@PathVariable`**:
    Used to extract values directly from the request URI path (e.g. mapping the `{id}` parameter in `/api/lost-items/{id}` to a Java method variable).
*   **`@RestControllerAdvice`**:
    Applied to classes that customize global exception handling. It allows intercepting all exceptions thrown from any `@RestController` controller methods.
*   **`@ExceptionHandler`**:
    Defines a method inside a `@RestControllerAdvice` class that handles specific exceptions and returns customized response entities.

---

## 2. Lombok Annotations (Reduces Boilerplate Code)

Lombok generates standard Java code during compilation, keeping the source files clean.

*   **`@Getter`** / **`@Setter`**:
    Generates getter and setter methods for all fields in the class automatically.
*   **`@NoArgsConstructor`**:
    Generates a default constructor with no parameters (required by JPA/Hibernate).
*   **`@AllArgsConstructor`**:
    Generates a constructor containing all class fields as parameters.
*   **`@RequiredArgsConstructor`**:
    Generates a constructor for all fields marked as `final` or annotated with `@NonNull`. Used for clean constructor-based dependency injection.
*   **`@Builder`**:
    Implements the Builder pattern, allowing you to create objects using a clean, readable fluent API (e.g. `User.builder().email("test@email.com").build()`).

---

## 3. Jakarta Persistence (JPA) & Database Annotations

Used to map Java objects to relational database tables.

*   **`@Entity`** *(in entity classes)*:
    Declares that the class is a database model/entity mapped to a database table.
*   **`@Table`**:
    Specifies the name of the database table that this entity maps to (e.g. `@Table(name = "users")`).
*   **`@Id`**:
    Marks the primary key field of the database table.
*   **`@GeneratedValue`**:
    Configures the strategy for generating primary keys. `GenerationType.IDENTITY` tells the database (PostgreSQL) to automatically auto-increment the ID.
*   **`@Column`**:
    Specifies details about a table column (e.g. `@Column(unique = true, nullable = false)`).
*   **`@Enumerated`**:
    Tells JPA how to persist Enum values in the database. `EnumType.STRING` saves the Enum as its string name (e.g. `"ADMIN"`, `"USER"`, `"OPEN"`, `"CLAIMED"`) instead of its integer index.
*   **`@ManyToOne`**:
    Defines a single-valued association to another entity class (e.g. many `LostItem` posts belong to one `User`).
*   **`@OneToMany`**:
    Defines a multi-valued association pointing to other entities (e.g. one `User` has multiple `LostItem` posts).
*   **`@JoinColumn`**:
    Configures the physical database column that acts as the foreign key referencing another table (e.g. the column `user_id` inside `lost_items` table references the `id` column of `users`).
*   **`@PrePersist`**:
    A lifecycle hook callback annotation that executes code inside the entity right before it is first inserted into the database (e.g. setting initial creation timestamps).
*   **`@PreUpdate`**:
    A lifecycle hook callback annotation that executes code inside the entity right before it is updated in the database (e.g. setting update timestamps).

---

## 4. Jakarta Validation Annotations

Ensures incoming data from clients matches our requirements.

*   **`@Valid`**:
    Tells Spring to run validation checks on an incoming request body or object before executing the controller method.
*   **`@NotBlank`**:
    Enforces that a string field is not null and contains at least one non-whitespace character.
*   **`@NotNull`**:
    Enforces that a field is not null (used for date fields, IDs, etc.).
*   **`@Size`**:
    Validates that the size of a string, collection, map, or array falls within specified boundaries (e.g. enforcing password length limits).
*   **`@Pattern`**:
    Validates that a string matches a specific regular expression pattern (e.g. validating phone numbers or special input formats).

---

## 5. Core Libraries and Technologies Used

1.  **Spring Security**:
    Secures our application by managing login validation, intercepting requests, enforcing role-based permissions, and keeping the application stateless.
2.  **Spring Data JPA**:
    Provides repository interfaces to communicate with PostgreSQL database tables without writing manual SQL queries.
3.  **JJWT (Java JSON Web Token)**:
    A library used to create, sign, parse, and validate JSON Web Tokens (JWT) for secure, stateless client-server authentication.
4.  **BCrypt**:
    A cryptographic password hashing function used to safely encrypt passwords before storing them in the database.
5.  **PostgreSQL**:
    The relational database system used to persist users, items, and claim requests.
6.  **Springdoc OpenAPI (Swagger)**:
    Automatically generates interactive API documentation (Swagger UI) for our REST endpoints, allowing easy browsing and execution of requests in a web browser.
