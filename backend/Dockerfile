FROM eclipse-temurin:17-jre
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
RUN groupadd -r movieapp && useradd -r -g movieapp movieapp
WORKDIR /app
COPY target/movie-streaming-backend-1.0.0.jar app.jar
COPY certs/forcepoint-ca.crt /tmp/forcepoint-ca.crt
RUN keytool -import -trustcacerts -keystore /opt/java/openjdk/lib/security/cacerts -storepass changeit -noprompt -alias forcepoint -file /tmp/forcepoint-ca.crt && \
    cp /tmp/forcepoint-ca.crt /usr/local/share/ca-certificates/forcepoint-ca.crt && \
    update-ca-certificates && \
    rm /tmp/forcepoint-ca.crt
RUN chown -R movieapp:movieapp /app
USER movieapp
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -so /dev/null http://localhost:8080/api/v1/actuator/health
ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
