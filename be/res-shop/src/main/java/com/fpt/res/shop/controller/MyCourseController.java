package com.fpt.res.shop.controller;

import com.fpt.bom.shop.dto.my.LessonCompleteRequest;
import com.fpt.bom.shop.service.MyCourseService;
import com.fpt.core.common.annotation.SkipPermissionCheck;
import com.fpt.core.common.dto.UUIDRequest;
import com.fpt.core.common.web.Response;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/** Customer learning area: requires a token but no menu permission (customers have no role). */
@RestController
@RequestMapping("/shop/my")
@RequiredArgsConstructor
public class MyCourseController {

    private final MyCourseService myCourseService;

    @GetMapping("/course/list")
    @SkipPermissionCheck
    public Response<?> list() {
        return Response.ok(myCourseService.list());
    }

    @GetMapping("/course/{courseId}/learn")
    @SkipPermissionCheck
    public Response<?> learn(@PathVariable UUID courseId) {
        return Response.ok(myCourseService.learn(courseId));
    }

    @GetMapping("/course/{courseId}/status")
    @SkipPermissionCheck
    public Response<?> status(@PathVariable UUID courseId) {
        return Response.ok(myCourseService.status(courseId));
    }

    @PostMapping("/lesson/complete")
    @SkipPermissionCheck
    public Response<?> completeLesson(@Valid @RequestBody LessonCompleteRequest request) {
        return Response.ok(myCourseService.completeLesson(request));
    }

    @PostMapping("/course/enroll-free")
    @SkipPermissionCheck
    public Response<?> enrollFree(@Valid @RequestBody UUIDRequest request) {
        myCourseService.enrollFree(request.getId());
        return Response.ok();
    }
}
