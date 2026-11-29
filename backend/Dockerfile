# syntax=docker/dockerfile:1
# Backend BiblioTech · Dockerfile multi-stage
# Etapa 1 (build): compila con Maven y JDK 17. Las pruebas no se repiten aquí: ya las ejecuta ci.yml.
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
# Primero solo el pom: la capa de dependencias se reutiliza mientras el pom no cambie
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

# Etapa 2 (runtime): solo el JRE y el .jar; sin Maven, sin JDK y sin código fuente
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
# Usuario sin privilegios
RUN addgroup -S biblio && adduser -S biblio -G biblio
COPY --from=build /app/target/bibliotech-*.jar app.jar
USER biblio
ENV SPRING_PROFILES_ACTIVE=prod \
    JAVA_OPTS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
  CMD wget -qO- http://localhost:${PORT:-8080}/actuator/health | grep -q '"status":"UP"' || exit 1
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
