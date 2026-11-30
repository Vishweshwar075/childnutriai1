package com.childnutri.childnutri2.controller;

import com.childnutri.childnutri2.dto.DashboardStatsDTO;
import com.childnutri.childnutri2.service.NutritionAssessmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final NutritionAssessmentService assessmentService;

    public DashboardController(NutritionAssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsDTO> getStats() {
        DashboardStatsDTO stats = assessmentService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
