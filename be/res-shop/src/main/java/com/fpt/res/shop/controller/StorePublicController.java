package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.store.PublicCourseFilterRequest;
import com.fpt.bom.shop.dto.store.PublicProductFilterRequest;
import com.fpt.bom.shop.dto.store.StoreChatRequest;
import com.fpt.bom.shop.service.StoreChatService;
import com.fpt.bom.shop.service.StoreCourseService;
import com.fpt.bom.shop.service.StoreProductService;
import com.fpt.core.common.web.Response;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/** Anonymous storefront; the path is listed in the Consul {@code security.white-list}. */
@RestController
@RequestMapping("/shop/public")
@RequiredArgsConstructor
public class StorePublicController {

    private final StoreProductService storeProductService;
    private final StoreCourseService storeCourseService;
    private final StoreChatService storeChatService;

    @GetMapping("/card-set/list")
    public Response<?> cardSets() {
        return Response.ok(storeProductService.cardSets());
    }

    @GetMapping("/product/search")
    public Response<?> searchProducts(@Valid @ModelAttribute PublicProductFilterRequest filter) {
        return Response.ok(storeProductService.search(filter));
    }

    @GetMapping("/product/{id}")
    public Response<?> viewProduct(@PathVariable UUID id) {
        return Response.ok(storeProductService.view(id));
    }

    @GetMapping("/course/search")
    public Response<?> searchCourses(@Valid @ModelAttribute PublicCourseFilterRequest filter) {
        return Response.ok(storeCourseService.search(filter));
    }

    @GetMapping("/course/{idOrSlug}")
    public Response<?> viewCourse(@PathVariable String idOrSlug) {
        return Response.ok(storeCourseService.view(idOrSlug));
    }

    @PostMapping("/chat")
    public Response<?> chat(@Valid @RequestBody StoreChatRequest request) {
        return Response.ok(storeChatService.chat(request));
    }
}
