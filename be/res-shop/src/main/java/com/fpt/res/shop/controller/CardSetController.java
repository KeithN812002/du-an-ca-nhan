package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.cardset.CardSetCreateRequest;
import com.fpt.bom.shop.dto.cardset.CardSetFilterRequest;
import com.fpt.bom.shop.dto.cardset.CardSetUpdateRequest;
import com.fpt.bom.shop.service.CardSetService;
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

@RestController
@RequestMapping("/shop/card-set")
@RequiredArgsConstructor
public class CardSetController {

    private final CardSetService cardSetService;

    @GetMapping("/options")
    @SkipPermissionCheck
    public Response<?> options() {
        return Response.ok(cardSetService.options());
    }

    @GetMapping("/search")
    public Response<?> search(@Valid @ModelAttribute CardSetFilterRequest filter) {
        return Response.ok(cardSetService.search(filter));
    }

    @GetMapping("/{id}")
    public Response<?> view(@PathVariable UUID id) {
        return Response.ok(cardSetService.view(id));
    }

    @PostMapping("/create")
    public Response<?> create(@Valid @RequestBody CardSetCreateRequest request) {
        cardSetService.create(request);
        return Response.ok();
    }

    @PostMapping("/update")
    public Response<?> update(@Valid @RequestBody CardSetUpdateRequest request) {
        cardSetService.update(request);
        return Response.ok();
    }

    @PostMapping("/delete")
    public Response<?> delete(@Valid @RequestBody UUIDRequest request) {
        cardSetService.delete(request.getId());
        return Response.ok();
    }
}
