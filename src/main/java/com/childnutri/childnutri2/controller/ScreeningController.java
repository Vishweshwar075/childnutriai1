package com.childnutri.childnutri2.controller;

import com.childnutri.childnutri2.dto.ScreeningRequestDTO;
import com.childnutri.childnutri2.dto.ScreeningResultDTO;
import com.childnutri.childnutri2.service.ScreeningService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/screening")
public class ScreeningController {

    private final ScreeningService screeningService;

    public ScreeningController(ScreeningService screeningService) {
        this.screeningService = screeningService;
    }

    // Evaluate screening based on measurements
    @PostMapping("/evaluate")
    public ResponseEntity<ScreeningResultDTO> evaluate(@RequestBody ScreeningRequestDTO request) {
        ScreeningResultDTO result = screeningService.evaluateScreening(request);
        return ResponseEntity.ok(result);
    }

    // Alias for POST /api/screening
    @PostMapping
    public ResponseEntity<ScreeningResultDTO> evaluateDirect(@RequestBody ScreeningRequestDTO request) {
        return evaluate(request);
    }

    // Evaluate for existing child
    @GetMapping("/child/{childId}")
    public ResponseEntity<ScreeningResultDTO> evaluateForChild(@PathVariable Integer childId) {
        ScreeningRequestDTO req = new ScreeningRequestDTO();
        req.setChildId(childId);
        ScreeningResultDTO result = screeningService.evaluateScreening(req);
        return ResponseEntity.ok(result);
    }
}
