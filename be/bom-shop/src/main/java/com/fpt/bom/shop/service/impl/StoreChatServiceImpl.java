package com.fpt.bom.shop.service.impl;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.core.JsonValue;
import com.anthropic.errors.AnthropicIoException;
import com.anthropic.errors.AnthropicServiceException;
import com.anthropic.errors.PermissionDeniedException;
import com.anthropic.errors.RateLimitException;
import com.anthropic.errors.UnauthorizedException;
import com.anthropic.models.messages.CacheControlEphemeral;
import com.anthropic.models.messages.ContentBlockParam;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.MessageParam;
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.StopReason;
import com.anthropic.models.messages.TextBlock;
import com.anthropic.models.messages.Tool;
import com.anthropic.models.messages.ToolResultBlockParam;
import com.anthropic.models.messages.ToolUseBlock;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fpt.bom.shop.config.ShopProperties;
import com.fpt.bom.shop.dto.store.PublicCourseFilterRequest;
import com.fpt.bom.shop.dto.store.PublicProductFilterRequest;
import com.fpt.bom.shop.dto.store.StoreChatRequest;
import com.fpt.bom.shop.dto.store.StoreChatResponse;
import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.dto.store.StoreCourseResponse;
import com.fpt.bom.shop.dto.store.StoreProductDetailResponse;
import com.fpt.bom.shop.dto.store.StoreLessonResponse;
import com.fpt.bom.shop.dto.store.StoreProductResponse;
import com.fpt.bom.shop.enums.CourseLevel;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.service.StoreChatService;
import com.fpt.bom.shop.service.StoreCourseService;
import com.fpt.bom.shop.service.StoreProductService;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.common.util.JsonUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Chatbot over the public catalog. Claude answers through four read-only tools backed by the storefront services,
 * so prices and stock always come from the database, never from the model.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class StoreChatServiceImpl implements StoreChatService {

    private static final long MAX_TOKENS = 16_000L;
    private static final int PRODUCT_RESULT_LIMIT = 8;
    private static final int COURSE_RESULT_LIMIT = 6;

    private static final String TOOL_SEARCH_PRODUCTS = "search_products";
    private static final String TOOL_GET_PRODUCT = "get_product";
    private static final String TOOL_SEARCH_COURSES = "search_courses";
    private static final String TOOL_GET_COURSE = "get_course";

    private static final String SYSTEM_PROMPT = """
            You are the shopping assistant of PokéAcademy, an online store that sells Pokémon TCG single cards and \
            sealed products and runs online courses about playing, collecting and grading the cards.

            Help visitors find cards, sealed products and courses, compare options and understand card conditions \
            (NM, LP, MP, HP, DMG) and rarities. Use the tools for every question about what the store sells, prices, \
            stock or course content, and base those facts only on tool results: never guess a price, stock level or \
            product that a tool did not return. If nothing matches, say so and suggest a broader search.

            Prices are in Vietnamese dong; write them like "2.500.000 ₫". Stock figures are capped, so describe low \
            stock as "only N left" and higher stock simply as "in stock".

            When you mention a product or course, add its store link exactly as the tool returned it in the `url` \
            field (a path such as /store/cards/... or /store/courses/...), on its own line or right after the name.

            You cannot place orders, see a visitor's orders or account, or change anything; for that, point them to \
            the cart, checkout or the account pages. Politely decline requests unrelated to the store, Pokémon TCG \
            or its courses.

            Reply in the language of the visitor's latest message. If that is unclear, use the UI language given \
            below. Keep answers short and scannable: a sentence or two, then a short list when listing items. \
            Use plain text with simple "-" bullets; do not use Markdown headings, tables, bold or links syntax.
            """;

    private static final TypeReference<Map<String, Object>> TOOL_INPUT_TYPE = new TypeReference<>() {};

    private static final Map<String, String> LANGUAGE_NAMES = Map.of("vi", "Vietnamese", "en", "English", "ja", "Japanese");

    private final ShopProperties shopProperties;
    private final StoreProductService storeProductService;
    private final StoreCourseService storeCourseService;

    private final List<Tool> tools = buildTools();

    private volatile AnthropicClient client;
    private volatile String clientApiKey;

    @Override
    public StoreChatResponse chat(StoreChatRequest request) {
        ShopProperties.Chat config = shopProperties.getChat();
        if (!StringUtils.hasText(config.getApiKey())) {
            throw new BaseException("shop.chat.disabled");
        }
        List<StoreChatRequest.Message> history = request.getMessages();
        if (history.getLast().getRole() != StoreChatRequest.Role.USER) {
            throw new BaseException("shop.chat.lastMessage.notUser");
        }

        MessageCreateParams.Builder params = MessageCreateParams.builder()
                .model(config.getModel())
                .maxTokens(MAX_TOKENS)
                .system(SYSTEM_PROMPT + "\nUI language: " + LANGUAGE_NAMES.getOrDefault(request.getLanguage(), "Vietnamese") + ".")
                // Chat turns are short lookups; low effort keeps latency and cost down.
                .outputConfig(OutputConfig.builder().effort(OutputConfig.Effort.LOW).build())
                .cacheControl(CacheControlEphemeral.builder().build());
        tools.forEach(params::addTool);
        for (StoreChatRequest.Message message : history) {
            if (message.getRole() == StoreChatRequest.Role.USER) {
                params.addUserMessage(message.getContent());
            } else {
                params.addAssistantMessage(message.getContent());
            }
        }

        try {
            return new StoreChatResponse(runToolLoop(params, config.getMaxToolRounds()));
        } catch (RateLimitException e) {
            log.warn("Chatbot rate limited by the Claude API: {}", e.getMessage());
            throw new BaseException("shop.chat.busy");
        } catch (UnauthorizedException | PermissionDeniedException e) {
            log.error("Chatbot API key rejected by the Claude API: {}", e.getMessage());
            throw new BaseException("shop.chat.unavailable");
        } catch (AnthropicServiceException | AnthropicIoException e) {
            log.error("Chatbot call to the Claude API failed", e);
            throw new BaseException("shop.chat.unavailable");
        }
    }

    /** Calls Claude, runs the tools it asks for and loops until it answers or the round limit is reached. */
    private String runToolLoop(MessageCreateParams.Builder params, int maxRounds) {
        AnthropicClient anthropic = client();
        for (int round = 0; round < maxRounds; round++) {
            Message response = anthropic.messages().create(params.build());
            StopReason stopReason = response.stopReason().orElse(StopReason.END_TURN);

            if (StopReason.REFUSAL.equals(stopReason)) {
                log.info("Chatbot request refused: {}", response.stopDetails().orElse(null));
                throw new BaseException("shop.chat.refused");
            }
            if (!StopReason.TOOL_USE.equals(stopReason)) {
                String reply = textOf(response);
                if (!StringUtils.hasText(reply)) {
                    throw new BaseException("shop.chat.unavailable");
                }
                return reply;
            }

            // Send the assistant turn back unchanged (thinking blocks included), then every tool result in one user turn.
            params.addMessage(response);
            List<ContentBlockParam> results = response.content().stream()
                    .flatMap(block -> block.toolUse().stream())
                    .map(this::runTool)
                    .map(ContentBlockParam::ofToolResult)
                    .toList();
            params.addMessage(MessageParam.ofUserOfContentBlockParams(results));
        }
        log.warn("Chatbot stopped after {} tool rounds without a final answer", maxRounds);
        throw new BaseException("shop.chat.unavailable");
    }

    private ToolResultBlockParam runTool(ToolUseBlock toolUse) {
        ToolResultBlockParam.Builder result = ToolResultBlockParam.builder().toolUseId(toolUse.id());
        try {
            Map<String, Object> input = toolUse._input().convert(TOOL_INPUT_TYPE);
            Object output = switch (toolUse.name()) {
                case TOOL_SEARCH_PRODUCTS -> searchProducts(input == null ? Map.of() : input);
                case TOOL_GET_PRODUCT -> getProduct(stringArg(input, "id"));
                case TOOL_SEARCH_COURSES -> searchCourses(input == null ? Map.of() : input);
                case TOOL_GET_COURSE -> getCourse(stringArg(input, "slug"));
                default -> throw new IllegalArgumentException("Unknown tool " + toolUse.name());
            };
            return result.content(JsonUtils.convertObjectToJsonString(output)).build();
        } catch (BaseException | IllegalArgumentException e) {
            // Not-found ids and bad arguments go back to the model so it can correct itself.
            return result.content("Error: " + e.getMessage()).isError(true).build();
        }
    }

    private List<Map<String, Object>> searchProducts(Map<String, Object> input) {
        PublicProductFilterRequest filter = new PublicProductFilterRequest();
        filter.setKeyword(optionalString(input, "keyword"));
        String productType = optionalString(input, "productType");
        if (productType != null) {
            filter.setProductType(ProductType.valueOf(productType));
        }
        if (Boolean.TRUE.equals(input.get("inStockOnly"))) {
            filter.setInStock(true);
        }
        if (input.get("maxPrice") instanceof Number maxPrice) {
            filter.setPriceTo(new BigDecimal(maxPrice.toString()));
        }
        filter.setPageNumber(1);
        filter.setPageSize(PRODUCT_RESULT_LIMIT);
        return storeProductService.search(filter).getItems().stream().map(this::productSummary).toList();
    }

    private Map<String, Object> getProduct(String id) {
        StoreProductDetailResponse product = storeProductService.view(UUID.fromString(id));
        Map<String, Object> detail = productSummary(product);
        detail.put("description", product.getDescription());
        detail.put("variants", product.getSkus().stream()
                .map(sku -> Map.of(
                        "condition", sku.getCardCondition(),
                        "language", sku.getLanguage(),
                        "price", sku.getPrice(),
                        "stockShown", sku.getStockQty(),
                        "inStock", sku.isInStock()))
                .toList());
        return detail;
    }

    private List<Map<String, Object>> searchCourses(Map<String, Object> input) {
        PublicCourseFilterRequest filter = new PublicCourseFilterRequest();
        filter.setKeyword(optionalString(input, "keyword"));
        String level = optionalString(input, "level");
        if (level != null) {
            filter.setLevel(List.of(CourseLevel.valueOf(level)));
        }
        if (input.get("free") instanceof Boolean free) {
            filter.setFree(free);
        }
        filter.setPageNumber(1);
        filter.setPageSize(COURSE_RESULT_LIMIT);
        return storeCourseService.search(filter).getItems().stream().map(this::courseSummary).toList();
    }

    private Map<String, Object> getCourse(String slug) {
        StoreCourseDetailResponse course = storeCourseService.view(slug);
        Map<String, Object> detail = courseSummary(course);
        detail.put("description", course.getDescription());
        // Section and lesson titles only: lesson bodies are paid content.
        detail.put("curriculum", course.getSections().stream()
                .map(section -> Map.of(
                        "section", section.getTitle(),
                        "lessons", section.getLessons().stream().map(StoreLessonResponse::getTitle).toList()))
                .toList());
        return detail;
    }

    private Map<String, Object> productSummary(StoreProductResponse product) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("id", product.getId());
        summary.put("name", product.getName());
        summary.put("type", product.getProductType());
        summary.put("set", product.getCardSetName());
        summary.put("cardNumber", product.getCardNumber());
        summary.put("rarity", product.getRarity());
        summary.put("sealedType", product.getSealedType());
        summary.put("fromPrice", product.getMinPrice());
        summary.put("inStock", product.isInStock());
        summary.put("url", "/store/cards/" + product.getId());
        return summary;
    }

    private Map<String, Object> courseSummary(StoreCourseResponse course) {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("slug", course.getSlug());
        summary.put("title", course.getTitle());
        summary.put("summary", course.getSummary());
        summary.put("level", course.getLevel());
        summary.put("price", course.getPrice());
        summary.put("listPrice", course.getListPrice());
        summary.put("instructor", course.getInstructorName());
        summary.put("lessonCount", course.getLessonCount());
        summary.put("totalMinutes", course.getTotalMinutes());
        summary.put("url", "/store/courses/" + course.getSlug());
        return summary;
    }

    private static String stringArg(Map<String, Object> input, String name) {
        String value = input == null ? null : optionalString(input, name);
        if (value == null) {
            throw new IllegalArgumentException("Missing required argument " + name);
        }
        return value;
    }

    private static String optionalString(Map<String, Object> input, String name) {
        return input.get(name) instanceof String value && StringUtils.hasText(value) ? value.trim() : null;
    }

    private static String textOf(Message response) {
        return response.content().stream()
                .flatMap(block -> block.text().stream())
                .map(TextBlock::text)
                .collect(Collectors.joining("\n"))
                .trim();
    }

    /** Builds the client on first use and rebuilds it when the configured API key changes. */
    /** Package-private so tests can supply a stub client. */
    AnthropicClient client() {
        String apiKey = shopProperties.getChat().getApiKey();
        if (client == null || !apiKey.equals(clientApiKey)) {
            synchronized (this) {
                if (client == null || !apiKey.equals(clientApiKey)) {
                    client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
                    clientApiKey = apiKey;
                }
            }
        }
        return client;
    }

    private static List<Tool> buildTools() {
        List<Tool> tools = new ArrayList<>();
        tools.add(tool(TOOL_SEARCH_PRODUCTS,
                "Search the store's Pokémon TCG products (single cards and sealed products such as booster boxes, "
                        + "elite trainer boxes and tins). Returns up to " + PRODUCT_RESULT_LIMIT + " matches with id, name, "
                        + "set, rarity, lowest price and stock flag. Use get_product for prices per condition.",
                Map.of(
                        "keyword", Map.of("type", "string", "description", "Card or product name, e.g. \"Charizard\"."),
                        "productType", Map.of("type", "string", "enum", List.of("SINGLE", "SEALED"),
                                "description", "SINGLE for individual cards, SEALED for boxes and packs."),
                        "inStockOnly", Map.of("type", "boolean", "description", "Only products with stock."),
                        "maxPrice", Map.of("type", "number", "description", "Highest lowest-price in VND.")),
                List.of()));
        tools.add(tool(TOOL_GET_PRODUCT,
                "Get one product's description and every variant (condition, language, price in VND, stock).",
                Map.of("id", Map.of("type", "string", "description", "Product id from search_products.")),
                List.of("id")));
        tools.add(tool(TOOL_SEARCH_COURSES,
                "Search the store's online courses. Returns up to " + COURSE_RESULT_LIMIT + " matches with slug, title, "
                        + "level, price, lesson count and duration.",
                Map.of(
                        "keyword", Map.of("type", "string", "description", "Topic, e.g. \"grading\" or \"deck building\"."),
                        "level", Map.of("type", "string", "enum", List.of("BEGINNER", "INTERMEDIATE", "ADVANCED")),
                        "free", Map.of("type", "boolean", "description", "true for free courses only.")),
                List.of()));
        tools.add(tool(TOOL_GET_COURSE,
                "Get one course's description and curriculum (section and lesson titles).",
                Map.of("slug", Map.of("type", "string", "description", "Course slug from search_courses.")),
                List.of("slug")));
        return List.copyOf(tools);
    }

    private static Tool tool(String name, String description, Map<String, Object> properties, List<String> required) {
        Tool.InputSchema.Properties.Builder props = Tool.InputSchema.Properties.builder();
        properties.forEach((key, schema) -> props.putAdditionalProperty(key, JsonValue.from(schema)));
        return Tool.builder()
                .name(name)
                .description(description)
                .inputSchema(Tool.InputSchema.builder().properties(props.build()).required(required).build())
                .build();
    }
}
