package com.childnutri.childnutri2.repository;

import com.childnutri.childnutri2.entity.NutritionAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NutritionAssessmentRepository
        extends JpaRepository<NutritionAssessment, Integer> {

    List<NutritionAssessment> findByChildIdOrderByAssessmentDateDesc(Integer childId);

    List<NutritionAssessment> findAllByOrderByAssessmentDateDesc();

    long countByNutritionalStatusIgnoreCase(String status);
}