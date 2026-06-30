# =============================================================
# Stage 1 — BUILD
# Full Maven + JDK image compiles source and packages the JAR
# =============================================================
FROM maven:3.9.6-eclipse-temurin-17 AS build

WORKDIR /app

# Copy pom.xml first so Maven dependency layer is cached separately.
# Dependencies are only re-downloaded when pom.xml changes.
COPY pom.xml .
RUN mvn dependency:go-offline -B -q

# Copy source code and build the executable fat JAR
COPY src ./src
RUN mvn clean package -DskipTests -B -q

# =============================================================
# Stage 2 — RUNTIME
# Minimal JRE-only Alpine image — no Maven, no JDK, no sources
# Final image size: ~180 MB vs ~700 MB for the build stage
# =============================================================
FROM eclipse-temurin:17-jre-alpine AS runtime

WORKDIR /app

# Create a non-root user for security best practice
RUN addgroup -S spring && adduser -S spring -G spring

# Copy only the built JAR from the build stage
COPY --from=build /app/target/*.jar app.jar

RUN chown spring:spring app.jar

USER spring

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
