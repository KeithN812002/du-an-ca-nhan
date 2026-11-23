package com.fpt.bom.shop.dto.store;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

/**
 * One chatbot turn. The storefront keeps the conversation and resends it each time; the last message must be
 * the user's new question.
 */
@Data
public class StoreChatRequest {

    @NotEmpty(message = "{shop.chat.messages.notEmpty}")
    @Size(max = 20, message = "{shop.chat.messages.size}")
    private List<@Valid Message> messages;

    /** UI language (vi, en, ja) used when the question itself does not make the language clear. */
    @Pattern(regexp = "vi|en|ja", message = "{shop.chat.language.pattern}")
    private String language;

    @Data
    public static class Message {

        @NotNull(message = "{shop.chat.role.notNull}")
        private Role role;

        @NotBlank(message = "{shop.chat.content.notBlank}")
        @Size(max = 1000, message = "{shop.chat.content.size}")
        private String content;
    }

    public enum Role {
        USER,
        ASSISTANT
    }
}
