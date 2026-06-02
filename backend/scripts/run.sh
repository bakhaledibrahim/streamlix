#!/bin/bash

# Movie Streaming Backend - Run Script

set -e

echo "=== Movie Streaming Backend ==="

case "${1:-help}" in
  build)
    echo "Building project..."
    ./mvnw clean package -DskipTests
    echo "Build complete! JAR file in target/"
    ;;
  test)
    echo "Running tests..."
    ./mvnw test
    echo "Tests complete!"
    ;;
  dev)
    echo "Starting in development mode..."
    ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
    ;;
  prod)
    echo "Starting in production mode..."
    java -jar target/movie-streaming-backend-*.jar --spring.profiles.active=prod
    ;;
  docker)
    echo "Starting with Docker Compose..."
    docker-compose up -d --build
    echo "Services started! Backend: http://localhost:8080"
    ;;
  docker-down)
    echo "Stopping Docker services..."
    docker-compose down
    ;;
  lint)
    echo "Running PMD checks..."
    ./mvnw pmd:check
    ;;
  clean)
    echo "Cleaning project..."
    ./mvnw clean
    ;;
  *)
    echo "Usage: ./run.sh [command]"
    echo ""
    echo "Commands:"
    echo "  build       Build the project"
    echo "  test        Run tests"
    echo "  dev         Run in development mode"
    echo "  prod        Run in production mode"
    echo "  docker      Start with Docker Compose"
    echo "  docker-down Stop Docker services"
    echo "  lint        Run code quality checks"
    echo "  clean       Clean build artifacts"
    ;;
esac