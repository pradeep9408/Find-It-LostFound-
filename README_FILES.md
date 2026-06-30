# Campus Lost & Found Platform - File Structure Guide

This document describes the folder structure and explains the purpose of each file currently in the codebase.

---

## Folder Structure

```text
lostfound/
│
├── pom.xml                                  # Maven dependencies and project config (includes Swagger dependency)
├── HELP.md                                  # Default Spring Boot help file
├── mvnw / mvnw.cmd                          # Maven wrapper executable scripts
│
└── src/
    ├── main/
    │   ├── java/com/project/lostfound/
    │   │   │
    │   │   ├── LostfoundApplication.java    # Spring Boot Main Class
    │   │   │
    │   │   ├── config/
    │   │   │   └── SecurityConfig.java      # Spring Security configuration, Beans, and endpoints permissions
    │   │   │
    │   │   ├── controller/
    │   │   │   ├── AuthController.java      # REST endpoints for registration and login
    │   │   │   ├── LostItemController.java  # CRUD REST endpoints for lost items
    │   │   │   ├── FoundItemController.java # CRUD REST endpoints for found items
    │   │   │   ├── ClaimRequestController.java # REST endpoints for submitting and processing claims
    │   │   │   ├── AdminController.java      # REST endpoints for admin user management actions
    │   │   │   └── TestController.java      # REST endpoints for verifying roles/JWT
    │   │   │
    │   │   ├── dto/                         # Data Transfer Objects (DTOs)
    │   │   │   ├── AuthResponse.java        # Contains JWT token returned on successful login
    │   │   │   ├── LoginRequest.java        # Payload for login requests
    │   │   │   ├── RegisterRequest.java     # Payload for registration requests
    │   │   │   ├── LostItemRequest.java     # Input validation payload for lost items
    │   │   │   ├── LostItemResponse.java    # Mapped database output payload for lost items
    │   │   │   ├── FoundItemRequest.java    # Input validation payload for found items
    │   │   │   ├── FoundItemResponse.java   # Mapped database output payload for found items
    │   │   │   ├── ClaimRequestDto.java     # Input validation payload for claims
    │   │   │   └── ClaimResponseDto.java    # Mapped database output payload for claims
    │   │   │
    │   │   ├── entity/
    │   │   │   ├── User.java                # JPA Entity for users (implements UserDetails)
    │   │   │   ├── LostItem.java            # JPA Entity for lost items with audit fields
    │   │   │   ├── FoundItem.java           # JPA Entity for found items with audit fields
    │   │   │   └── ClaimRequest.java        # JPA Entity for claim requests (pending, approved, rejected)
    │   │   │
    │   │   ├── enums/
    │   │   │   ├── Role.java                # Defines USER and ADMIN roles
    │   │   │   ├── ClaimStatus.java         # Enums for claim status (PENDING, APPROVED, REJECTED)
    │   │   │   ├── FoundItemStatus.java     # Enums for found item status (AVAILABLE, CLAIMED, RETURNED)
    │   │   │   └── LostItemStatus.java      # Enums for lost item status (OPEN, CLAIMED, CLOSED)
    │   │   │
    │   │   ├── exception/                   # Exception mapping and advice
    │   │   │   ├── ResourceNotFoundException.java # Thrown when record doesn't exist
    │   │   │   ├── DuplicateResourceException.java # Thrown when uniqueness check fails
    │   │   │   ├── InvalidRequestException.java # Thrown when validation/details are invalid
    │   │   │   └── GlobalExceptionHandler.java # Intercepts and formats errors cleanly
    │   │   │
    │   │   ├── repository/
    │   │   │   ├── UserRepository.java      # JPA repository for Database operations on User
    │   │   │   ├── LostItemRepository.java  # JPA repository for Database operations on LostItem
    │   │   │   ├── FoundItemRepository.java # JPA repository for Database operations on FoundItem
    │   │   │   └── ClaimRequestRepository.java # JPA repository for Database operations on ClaimRequest
    │   │   │
    │   │   ├── security/
    │   │   │   ├── CustomUserDetailsService.java # Loads UserDetails from the database by email
    │   │   │   ├── JwtAuthenticationFilter.java  # Custom filter to authenticate JWTs on each request
    │   │   │   └── JwtService.java          # Utility for creating, parsing, and validating JWTs
    │   │   │
    │   │   └── service/
    │   │       ├── AuthService.java         # Authentication service interface
    │   │       ├── LostItemService.java     # Lost Item operations interface
    │   │       ├── FoundItemService.java    # Found Item operations interface
    │   │       ├── ClaimRequestService.java # Claims operations interface
    │   │       ├── AdminService.java        # User management administration interface
    │   │       └── impl/
    │   │           ├── AuthServiceImpl.java # Implementations of authentication services
    │   │           ├── LostItemServiceImpl.java  # Implementations of lost item CRUD operations
    │   │           ├── FoundItemServiceImpl.java # Implementations of found item CRUD operations
    │   │           ├── ClaimRequestServiceImpl.java # Implementations of claim processing workflows
    │   │           └── AdminServiceImpl.java # Implementations of user management administration actions
    │   │
    │   └── resources/
    │       └── application.properties       # Database settings and application configuration
    │
    └── test/java/com/project/lostfound/
        └── LostfoundApplicationTests.java   # Spring Boot context loading test
```

---

## File Explanations

### Root Files
1. **[pom.xml](file:///c:/Users/Dell/Downloads/lostfound/pom.xml)**: Manages dependencies, expanded to include `springdoc-openapi-starter-webmvc-ui` version `2.8.5` for Swagger.

### Configurations
2. **[SecurityConfig.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/config/SecurityConfig.java)**: Sets up authorization matching. Permitted paths include Swagger resources (`/swagger-ui/**`, `/v3/api-docs/**`, etc.). Restricted admin paths include `/api/admin/**` and claims approve/reject routes.

### Controllers
3. **[AuthController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/AuthController.java)**: Registration/Login APIs.
4. **[LostItemController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/LostItemController.java)**: Exposes endpoints for Lost Item CRUD actions.
5. **[FoundItemController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/FoundItemController.java)**: Exposes endpoints for Found Item CRUD actions.
6. **[ClaimRequestController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/ClaimRequestController.java)**: Handles claim requests submitting (`POST /api/claims`), viewing (`GET /api/claims`), and approval / rejection.
7. **[AdminController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/AdminController.java)**: Exposes endpoints `/api/admin/users` to view all users, disable accounts, enable accounts, and delete them.
8. **[TestController.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/controller/TestController.java)**: Role-verification testing endpoints.

### Data Transfer Objects (DTOs)
9. **[ClaimRequestDto.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/dto/ClaimRequestDto.java)**: Validates claim submission data (`lostItemId`, `foundItemId`, and proof `description`).
10. **[ClaimResponseDto.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/dto/ClaimResponseDto.java)**: Formats returned claim records.

### Database Entities
11. **[ClaimRequest.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/entity/ClaimRequest.java)**: Maps `claim_requests` database table, containing the claimant (User), target lost/found items, description, claim status, and creation timestamps.

### Exception Package
12. **[ResourceNotFoundException.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/exception/ResourceNotFoundException.java)**, **[DuplicateResourceException.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/exception/DuplicateResourceException.java)**, and **[InvalidRequestException.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/exception/InvalidRequestException.java)**: Custom domain exceptions.
13. **[GlobalExceptionHandler.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/exception/GlobalExceptionHandler.java)**: Controller advice formatting exception outputs to structured JSON error payloads with relevant HTTP statuses (404, 409, 400, 401, 500).

### Repositories
14. **[ClaimRequestRepository.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/repository/ClaimRequestRepository.java)**: JPA query operations for `ClaimRequest`.

### Services
15. **[ClaimRequestService.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/service/ClaimRequestService.java)** / **[AdminService.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/service/AdminService.java)**: Defined business interfaces.
16. **[ClaimRequestServiceImpl.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/service/impl/ClaimRequestServiceImpl.java)**: Implements claim submission checks, sets pending claims, handles approvals, and auto-rejects other pending claims when an item is claimed.
17. **[AdminServiceImpl.java](file:///c:/Users/Dell/Downloads/lostfound/src/main/java/com/project/lostfound/service/impl/AdminServiceImpl.java)**: User profile state manipulations (active status toggles and account deletion).
