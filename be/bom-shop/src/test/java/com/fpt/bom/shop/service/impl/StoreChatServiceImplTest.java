package com.fpt.bom.shop.service.impl;

import com.anthropic.client.AnthropicClient;
import com.anthropic.core.ObjectMappers;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.services.blocking.MessageService;
import com.fpt.bom.shop.config.ShopProperties;
import com.fpt.bom.shop.dto.store.PublicProductFilterRequest;
import com.fpt.bom.shop.dto.store.StoreChatRequest;
import com.fpt.bom.shop.dto.store.StoreProductResponse;
import com.fpt.bom.shop.service.StoreCourseService;
import com.fpt.bom.shop.service.StoreProductService;
import com.fpt.core.common.dto.PageResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StoreChatServiceImplTest {

    @Mock
    private StoreProductService storeProductService;
    @Mock
    private StoreCourseService storeCourseService;
    @Mock
    private AnthropicClient anthropicClient;
    @Mock
    private MessageService messageService;

    private ShopProperties properties;
    private StoreChatServiceImpl service;

    @BeforeEach
    void setUp() {
        properties = new ShopProperties();
        properties.getChat().setApiKey("test-key");
        service = new StoreChatServiceImpl(properties, storeProductService, storeCourseService) {
            @Override
            AnthropicClient client() {
                return anthropicClient;
            }
        };
    }

    @Test
    void chatIsDisabledWithoutApiKey() {
        properties.getChat().setApiKey(" ");

        assertErrorCode("shop.chat.disabled", () -> service.chat(request(userMessage("Hi"))));
        verifyNoInteractions(anthropicClient);
    }

    @Test
    void rejectsConversationThatDoesNotEndWithUserQuestion() {
        StoreChatRequest.Message reply = new StoreChatRequest.Message();
        reply.setRole(StoreChatRequest.Role.ASSISTANT);
        reply.setContent("Hello!");

        assertErrorCode("shop.chat.lastMessage.notUser", () -> service.chat(request(userMessage("Hi"), reply)));
    }

    @Test
    void answersFromCatalogSearchResults() {
        UUID productId = UUID.randomUUID();
        StoreProductResponse charizard = new StoreProductResponse();
        charizard.setId(productId);
        charizard.setName("Charizard ex");
        charizard.setMinPrice(new BigDecimal("2500000"));
        charizard.setInStock(true);
        when(storeProductService.search(any())).thenReturn(new PageResult<>(List.of(charizard), 1, 1, 1, 8));

        when(anthropicClient.messages()).thenReturn(messageService);
        when(messageService.create(any(MessageCreateParams.class))).thenReturn(
                message("tool_use", """
                        [{"type": "tool_use", "id": "toolu_1", "name": "search_products",
                          "input": {"keyword": "Charizard", "inStockOnly": true}}]"""),
                message("end_turn", """
                        [{"type": "text", "text": "Có Charizard ex giá từ 2.500.000 ₫."}]"""));

        String reply = service.chat(request(userMessage("Có Charizard không?"))).getReply();

        assertThat(reply).isEqualTo("Có Charizard ex giá từ 2.500.000 ₫.");
        ArgumentCaptor<PublicProductFilterRequest> filter = ArgumentCaptor.forClass(PublicProductFilterRequest.class);
        verify(storeProductService).search(filter.capture());
        assertThat(filter.getValue().getKeyword()).isEqualTo("Charizard");
        assertThat(filter.getValue().getInStock()).isTrue();

        // The second call must carry the tool result built from the catalog, including the store link.
        ArgumentCaptor<MessageCreateParams> calls = ArgumentCaptor.forClass(MessageCreateParams.class);
        verify(messageService, times(2)).create(calls.capture());
        String secondCall = calls.getAllValues().get(1).messages().toString();
        assertThat(secondCall).contains("toolu_1").contains("/store/cards/" + productId);
    }

    @Test
    void refusalIsReportedAsError() {
        when(anthropicClient.messages()).thenReturn(messageService);
        when(messageService.create(any(MessageCreateParams.class))).thenReturn(message("refusal", "[]"));

        assertErrorCode("shop.chat.refused", () -> service.chat(request(userMessage("..."))));
    }

    /** Parses a response the way the SDK does, so the test does not depend on every builder-required field. */
    private static Message message(String stopReason, String contentJson) {
        String json = """
                {"id": "msg_test", "type": "message", "role": "assistant", "model": "claude-haiku-5-5",
                 "stop_reason": "%s", "stop_sequence": null, "content": %s,
                 "usage": {"input_tokens": 10, "output_tokens": 10}}
                """.formatted(stopReason, contentJson);
        try {
            return ObjectMappers.jsonMapper().readValue(json, Message.class);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }

    private static StoreChatRequest.Message userMessage(String content) {
        StoreChatRequest.Message message = new StoreChatRequest.Message();
        message.setRole(StoreChatRequest.Role.USER);
        message.setContent(content);
        return message;
    }

    private static StoreChatRequest request(StoreChatRequest.Message... messages) {
        StoreChatRequest request = new StoreChatRequest();
        request.setMessages(List.of(messages));
        request.setLanguage("vi");
        return request;
    }
}
