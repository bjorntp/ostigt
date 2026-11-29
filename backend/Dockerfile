FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY gradlew settings.gradle.kts build.gradle.kts ./
COPY gradle gradle
RUN ./gradlew --no-daemon -q dependencies > /dev/null
COPY src src
RUN ./gradlew --no-daemon bootJar -x test

FROM eclipse-temurin:21-jre
RUN useradd --system --no-create-home ostigt
WORKDIR /app
COPY --from=build /src/build/libs/*.jar app.jar
USER ostigt
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
