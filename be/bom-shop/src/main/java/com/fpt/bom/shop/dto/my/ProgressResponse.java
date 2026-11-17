package com.fpt.bom.shop.dto.my;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProgressResponse {

    private long completedCount;

    private long lessonCount;

    private int progressPercent;
}
