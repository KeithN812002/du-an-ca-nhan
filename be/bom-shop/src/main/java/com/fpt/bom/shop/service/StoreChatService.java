package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.store.StoreChatRequest;
import com.fpt.bom.shop.dto.store.StoreChatResponse;

/** Anonymous storefront chatbot that answers from the public card and course catalog. */
public interface StoreChatService {

    StoreChatResponse chat(StoreChatRequest request);
}
