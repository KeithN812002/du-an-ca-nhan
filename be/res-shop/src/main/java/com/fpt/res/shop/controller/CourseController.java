package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.course.CourseCreateRequest;
import com.fpt.bom.shop.dto.course.CourseFilterRequest;
import com.fpt.bom.shop.dto.course.CourseUpdateRequest;
import com.fpt.bom.shop.service.CourseService;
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
@RequestMapping("/shop/course")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping("/search")
    public Response<?> search(@Valid @ModelAttribute CourseFilterRequest filter) {
        return Response.ok(courseService.search(filter));
    }

    @GetMapping("/{id}")
    public Response<?> view(@PathVariable UUID id) {
        return Response.ok(courseService.view(id));
    }

    @PostMapping("/create")
    public Response<?> create(@Valid @RequestBody CourseCreateRequest request) {
        courseService.create(request);
        return Response.ok();
    }

    @PostMapping("/update")
    public Response<?> update(@Valid @RequestBody CourseUpdateRequest request) {
        courseService.update(request);
        return Response.ok();
    }

    @PostMapping("/delete")
    public Response<?> delete(@Valid @RequestBody UUIDRequest request) {
        courseService.delete(request.getId());
        return Response.ok();
    }
}
