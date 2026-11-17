package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.order.OrderCancelRequest;
import com.fpt.bom.shop.dto.order.OrderFilterRequest;
import com.fpt.bom.shop.service.OrderService;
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
@RequestMapping("/shop/order")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping("/search")
    public Response<?> search(@Valid @ModelAttribute OrderFilterRequest filter) {
        return Response.ok(orderService.search(filter));
    }

    @GetMapping("/{id}")
    public Response<?> view(@PathVariable UUID id) {
        return Response.ok(orderService.view(id));
    }

    @PostMapping("/confirm")
    public Response<?> confirm(@Valid @RequestBody UUIDRequest request) {
        orderService.confirm(request.getId());
        return Response.ok();
    }

    @PostMapping("/confirm-payment")
    public Response<?> confirmPayment(@Valid @RequestBody UUIDRequest request) {
        orderService.confirmPayment(request.getId());
        return Response.ok();
    }

    @PostMapping("/ship")
    public Response<?> ship(@Valid @RequestBody UUIDRequest request) {
        orderService.ship(request.getId());
        return Response.ok();
    }

    @PostMapping("/complete")
    public Response<?> complete(@Valid @RequestBody UUIDRequest request) {
        orderService.complete(request.getId());
        return Response.ok();
    }

    @PostMapping("/cancel")
    public Response<?> cancel(@Valid @RequestBody OrderCancelRequest request) {
        orderService.cancel(request);
        return Response.ok();
    }
}
