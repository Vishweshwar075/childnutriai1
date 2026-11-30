package com.childnutri.childnutri2.controller;

import com.childnutri.childnutri2.entity.NutritionAssessment;
import com.childnutri.childnutri2.service.NutritionAssessmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/assessments")
public class NutritionAssessmentController {

    private final NutritionAssessmentService assessmentService;

    public NutritionAssessmentController(
            NutritionAssessmentService assessmentService) {
        this.assessmentService = assessmentService;
    }

    // CREATE
    @PostMapping
    public ResponseEntity<?> createAssessment(
            @RequestBody NutritionAssessment assessment) {
        try {
            NutritionAssessment saved = assessmentService.saveAssessment(assessment);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // READ ALL
    @GetMapping
    public List<NutritionAssessment> getAllAssessments() {
        return assessmentService.getAllAssessments();
    }

    // READ BY ID
    @GetMapping("/{id}")
    public ResponseEntity<NutritionAssessment> getAssessmentById(
            @PathVariable Integer id) {

        return assessmentService.getAssessmentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // READ BY CHILD ID
    @GetMapping("/child/{childId}")
    public List<NutritionAssessment> getAssessmentsByChildId(
            @PathVariable Integer childId) {
        return assessmentService.getAssessmentsByChildId(childId);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAssessment(
            @PathVariable Integer id) {

        assessmentService.deleteAssessment(id);
        return ResponseEntity.noContent().build();
    }
}