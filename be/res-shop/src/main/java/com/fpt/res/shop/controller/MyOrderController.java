package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.order.CheckoutRequest;
import com.fpt.bom.shop.dto.order.MyOrderFilterRequest;
import com.fpt.bom.shop.service.MyOrderService;
import com.fpt.core.common.annotation.SkipPermissionCheck;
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

/** Customer orders: requires a token but no menu permission (customers have no role). */
@RestController
@RequestMapping("/shop/my/order")
@RequiredArgsConstructor
public class MyOrderController {

    private final MyOrderService myOrderService;

    @PostMapping("/create")
    @SkipPermissionCheck
    public Response<?> create(@Valid @RequestBody CheckoutRequest request) {
        return Response.ok(myOrderService.create(request));
    }

    @GetMapping("/search")
    @SkipPermissionCheck
    public Response<?> search(@Valid @ModelAttribute MyOrderFilterRequest filter) {
        return Response.ok(myOrderService.search(filter));
    }

    @GetMapping("/{id}")
    @SkipPermissionCheck
    public Response<?> view(@PathVariable UUID id) {
        return Response.ok(myOrderService.view(id));
    }

    @PostMapping("/cancel")
    @SkipPermissionCheck
    public Response<?> cancel(@Valid @RequestBody UUIDRequest request) {
        myOrderService.cancel(request.getId());
        return Response.ok();
    }
}
