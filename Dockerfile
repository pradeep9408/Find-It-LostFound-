# ─── Stage 1: Build the Spring Boot application ───────────────────────────────
FROM eclipse-temurin:17-jdk-alpine AS builder

WORKDIR /app

# Copy Maven wrapper and POM first (layer cache for dependencies)
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Ensure mvnw is executable (Windows line endings stripped just in case)
RUN chmod +x mvnw && sed -i 's/\r$//' mvnw

# Download all dependencies (cached unless pom.xml changes)
RUN ./mvnw dependency:go-offline -B

# Copy source code and build the JAR (skip tests — run them separately in CI)
COPY src ./src
RUN ./mvnw clean package -DskipTests -B

# ─── Stage 2: Minimal runtime image ───────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine AS runtime

WORKDIR /app

# Create a non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only the fat JAR from the builder stage
COPY --from=builder /app/target/lostfound-0.0.1-SNAPSHOT.jar app.jar

# Transfer ownership to the non-root user
RUN chown appuser:appgroup app.jar

USER appuser

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
