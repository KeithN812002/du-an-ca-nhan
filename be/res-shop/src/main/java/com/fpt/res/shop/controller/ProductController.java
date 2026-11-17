package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.product.ProductCreateRequest;
import com.fpt.bom.shop.dto.product.ProductFilterRequest;
import com.fpt.bom.shop.dto.product.ProductUpdateRequest;
import com.fpt.bom.shop.service.ProductService;
import com.fpt.core.common.dto.UUIDRequest;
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

@RestController
@RequestMapping("/shop/product")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping("/search")
    public Response<?> search(@Valid @ModelAttribute ProductFilterRequest filter) {
        return Response.ok(productService.search(filter));
    }

    @GetMapping("/{id}")
    public Response<?> view(@PathVariable UUID id) {
        return Response.ok(productService.view(id));
    }

    @PostMapping("/create")
    public Response<?> create(@Valid @RequestBody ProductCreateRequest request) {
        productService.create(request);
        return Response.ok();
    }

    @PostMapping("/update")
    public Response<?> update(@Valid @RequestBody ProductUpdateRequest request) {
        productService.update(request);
        return Response.ok();
    }

    @PostMapping("/delete")
    public Response<?> delete(@Valid @RequestBody UUIDRequest request) {
        productService.delete(request.getId());
        return Response.ok();
    }
}
