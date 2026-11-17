package com.fpt.core.server.shop;

import com.jayway.jsonpath.DocumentContext;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;
import org.testcontainers.utility.MountableFile;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * AC-20: without a token the storefront endpoints (P-01..P-06) return data and only PUBLISHED items,
 * while customer endpoints (M-*) answer 401. Runs the real security chain and repositories against a
 * PostgreSQL container initialised with the project DDL plus {@code shop-public-access-fixture.sql}.
 * Skipped when no Docker-compatible engine is reachable (see be/README.md for Podman settings).
 */
@Testcontainers(disabledWithoutDocker = true)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("it")
class ShopPublicAccessIntegrationTest {

    private static final String INIT_DIR = "/docker-entrypoint-initdb.d/";
    /** Surefire runs with the module directory (be/core-server) as working directory. */
    private static final Path REPO_ROOT = Path.of("..", "..");

    private static final String PUBLISHED_PRODUCT = "00000000-0000-0000-0000-0000000000b1";
    private static final String DRAFT_PRODUCT = "00000000-0000-0000-0000-0000000000b2";
    private static final String PUBLISHED_COURSE_SLUG = "it-khoa-cong-khai";
    private static final String DRAFT_COURSE_SLUG = "it-khoa-nhap";

    @Container
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer(
            // Same image as docker-compose.yml; the full registry name keeps Podman from prompting for short names.
            DockerImageName.parse("docker.io/library/postgres:16.4").asCompatibleSubstituteFor("postgres"))
            .withCopyFileToContainer(MountableFile.forHostPath(REPO_ROOT.resolve("docker/postgres/init/10-sa.sql")),
                    INIT_DIR + "10-sa.sql")
            .withCopyFileToContainer(MountableFile.forHostPath(REPO_ROOT.resolve("docs/specs/FS-001-pokeacademy.sql")),
                    INIT_DIR + "90-shop.sql")
            .withCopyFileToContainer(MountableFile.forClasspathResource("shop-public-access-fixture.sql"),
                    INIT_DIR + "99-fixture.sql");

    @DynamicPropertySource
    static void datasource(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    private final HttpClient http = HttpClient.newHttpClient();

    @Value("${local.server.port}")
    private int port;

    @Test
    void cardSetListShowsOnlySetsWithPublishedProducts() throws Exception {
        List<String> codes = okJson(get("/shop/public/card-set/list")).read("$.data[*].code");

        assertThat(codes).contains("IT-PUB").doesNotContain("IT-DRAFT");
    }

    @Test
    void productSearchShowsOnlyPublishedProducts() throws Exception {
        List<String> ids = okJson(get("/shop/public/product/search?page=0&size=100")).read("$.data.items[*].id");

        assertThat(ids).contains(PUBLISHED_PRODUCT).doesNotContain(DRAFT_PRODUCT);
    }

    @Test
    void productDetailIsHiddenForDraft() throws Exception {
        assertThat(okJson(get("/shop/public/product/" + PUBLISHED_PRODUCT)).<String>read("$.data.id"))
                .isEqualTo(PUBLISHED_PRODUCT);
        assertThat(get("/shop/public/product/" + DRAFT_PRODUCT).statusCode()).isNotEqualTo(200);
    }

    @Test
    void courseSearchShowsOnlyPublishedCourses() throws Exception {
        List<String> slugs = okJson(get("/shop/public/course/search?page=0&size=100")).read("$.data.items[*].slug");

        assertThat(slugs).contains(PUBLISHED_COURSE_SLUG).doesNotContain(DRAFT_COURSE_SLUG);
    }

    @Test
    void courseDetailExposesOnlyPreviewLessonContent() throws Exception {
        List<Map<String, Object>> lessons = okJson(get("/shop/public/course/" + PUBLISHED_COURSE_SLUG))
                .read("$.data.sections[0].lessons");

        assertThat(lessons).hasSize(2);
        assertThat(lessons.get(0)).containsEntry("isPreview", true)
                .containsEntry("videoUrl", "https://video.example/preview");
        // Null fields are left out of the JSON, so "no content" means the key is absent or null.
        assertThat(lessons.get(1)).containsEntry("isPreview", false);
        assertThat(lessons.get(1).get("videoUrl")).isNull();
        assertThat(lessons.get(1).get("content")).isNull();
        assertThat(get("/shop/public/course/" + DRAFT_COURSE_SLUG).statusCode()).isNotEqualTo(200);
    }

    @Test
    void customerEndpointsRequireToken() throws Exception {
        HttpResponse<String> create = send(HttpRequest.newBuilder(uri("/shop/my/order/create"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{}")));
        HttpResponse<String> search = get("/shop/my/order/search");

        assertThat(create.statusCode()).isEqualTo(401);
        assertThat(search.statusCode()).isEqualTo(401);
    }

    private HttpResponse<String> get(String path) throws Exception {
        return send(HttpRequest.newBuilder(uri(path)).GET());
    }

    private HttpResponse<String> send(HttpRequest.Builder request) throws Exception {
        return http.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }

    private static DocumentContext okJson(HttpResponse<String> response) {
        assertThat(response.statusCode()).as(response.body()).isEqualTo(200);
        return JsonPath.parse(response.body());
    }
}
