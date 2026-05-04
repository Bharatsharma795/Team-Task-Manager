FROM eclipse-temurin:17-jdk-alpine AS build

WORKDIR /app
COPY backend ./backend

RUN cd backend && chmod +x mvnw && ./mvnw -DskipTests package

FROM eclipse-temurin:17-jre-alpine

WORKDIR /app
COPY --from=build /app/backend/target/team-task-manager-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
