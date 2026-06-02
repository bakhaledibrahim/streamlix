FROM eclipse-temurin:8-jre
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
RUN groupadd -r movieapp && useradd -r -g movieapp movieapp
WORKDIR /app
COPY target/*.jar app.jar
RUN chown -R movieapp:movieapp /app
USER movieapp
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/api/v1/actuator/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]