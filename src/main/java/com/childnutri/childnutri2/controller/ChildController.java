package com.childnutri.childnutri2.controller;

import com.childnutri.childnutri2.dto.ScreeningRequestDTO;
import com.childnutri.childnutri2.dto.ScreeningResultDTO;
import com.childnutri.childnutri2.entity.Child;
import com.childnutri.childnutri2.entity.NutritionAssessment;
import com.childnutri.childnutri2.service.ChildService;
import com.childnutri.childnutri2.service.NutritionAssessmentService;
import com.childnutri.childnutri2.service.ScreeningService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildService childService;
    private final NutritionAssessmentService assessmentService;
    private final ScreeningService screeningService;

    public ChildController(
            ChildService childService,
            NutritionAssessmentService assessmentService,
            ScreeningService screeningService) {
        this.childService = childService;
        this.assessmentService = assessmentService;
        this.screeningService = screeningService;
    }

    // CREATE
    @PostMapping
    public ResponseEntity<?> createChild(@RequestBody Child child) {
        if (child.getName() == null || child.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Child name is required");
        }
        if (child.getAge() == null || child.getAge() < 0) {
            return ResponseEntity.badRequest().body("Valid age is required");
        }
        Child savedChild = childService.saveChild(child);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedChild);
    }

    // READ ALL
    @GetMapping
    public List<Child> getAllChildren() {
        return childService.getAllChildren();
    }

    // READ BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Child> getChildById(@PathVariable Integer id) {
        return childService.getChildById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Child> updateChild(@PathVariable Integer id, @RequestBody Child child) {
        return childService.updateChild(id, child)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChild(@PathVariable Integer id) {
        childService.deleteChild(id);
        return ResponseEntity.noContent().build();
    }

    // SEARCH
    @GetMapping("/search")
    public List<Child> searchChildren(@RequestParam(required = false) String name) {
        return childService.searchChildren(name);
    }

    // CHILD ASSESSMENTS
    @GetMapping("/{id}/assessments")
    public List<NutritionAssessment> getAssessmentsForChild(@PathVariable Integer id) {
        return assessmentService.getAssessmentsByChildId(id);
    }

    // CHILD SCREENING RESULT
    @GetMapping("/{id}/screening")
    public ResponseEntity<?> getChildScreening(@PathVariable Integer id) {
        return childService.getChildById(id).map(child -> {
            ScreeningRequestDTO request = new ScreeningRequestDTO();
            request.setChildId(child.getId());
            request.setAge(child.getAge());
            request.setGender(child.getGender());
            request.setHeight(child.getHeight());
            request.setWeight(child.getWeight());
            request.setMuac(child.getMuac());
            ScreeningResultDTO result = screeningService.evaluateScreening(request);
            return ResponseEntity.ok(result);
        }).orElse(ResponseEntity.notFound().build());
    }
}