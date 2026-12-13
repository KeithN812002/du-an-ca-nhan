# Image BE cho production. Build context: thư mục be/.
# Cấu hình runtime (DB, Keycloak, MinIO...) đọc từ biến môi trường / application.yml, không đóng gói vào image.
FROM docker.io/library/maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /src

# Tải dependency trước (cache layer) rồi mới copy source.
COPY pom.xml ./
COPY core-common/pom.xml core-common/
COPY core-persistence/pom.xml core-persistence/
COPY core-security/pom.xml core-security/
COPY core-cache/pom.xml core-cache/
COPY core-storage/pom.xml core-storage/
COPY core-keycloak/pom.xml core-keycloak/
COPY core-email/pom.xml core-email/
COPY core-server/pom.xml core-server/
COPY bom-sa/pom.xml bom-sa/
COPY res-sa/pom.xml res-sa/
COPY bom-shop/pom.xml bom-shop/
COPY res-shop/pom.xml res-shop/
RUN mvn -q -B dependency:go-offline -DskipTests || true

COPY . .
RUN mvn -q -B package -DskipTests -pl core-server -am \
    && cp core-server/target/core-server-*.jar /src/app.jar

FROM docker.io/library/eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 1001 app
COPY --from=builder /src/app.jar app.jar
USER app
EXPOSE 8200
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
