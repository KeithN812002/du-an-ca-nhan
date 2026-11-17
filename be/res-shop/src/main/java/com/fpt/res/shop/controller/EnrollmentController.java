package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.enrollment.EnrollmentFilterRequest;
import com.fpt.bom.shop.service.EnrollmentService;
import com.fpt.core.common.web.Response;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/shop/enrollment")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @GetMapping("/search")
    public Response<?> search(@Valid @ModelAttribute EnrollmentFilterRequest filter) {
        return Response.ok(enrollmentService.search(filter));
    }
}
