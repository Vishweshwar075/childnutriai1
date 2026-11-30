package com.childnutri.childnutri2.service;

import com.childnutri.childnutri2.entity.Child;
import com.childnutri.childnutri2.entity.NutritionAssessment;
import com.childnutri.childnutri2.repository.ChildRepository;
import com.childnutri.childnutri2.repository.NutritionAssessmentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ChildRepository childRepository;
    private final NutritionAssessmentRepository assessmentRepository;
    private final NutritionAssessmentService assessmentService;

    public DataSeeder(
            ChildRepository childRepository,
            NutritionAssessmentRepository assessmentRepository,
            NutritionAssessmentService assessmentService) {
        this.childRepository = childRepository;
        this.assessmentRepository = assessmentRepository;
        this.assessmentService = assessmentService;
    }

    @Override
    public void run(String... args) {
        long childCount = childRepository.count();
        if (childCount < 4) {
            System.out.println(">>> Seeding presentation demo data for ChildNutri AI...");

            // 1. Normal Child
            Child c1 = new Child();
            c1.setName("Aarav Sharma (Demo)");
            c1.setAge(4);
            c1.setGender("Male");
            c1.setHeight(new BigDecimal("102.00"));
            c1.setWeight(new BigDecimal("16.50"));
            c1.setMuac(new BigDecimal("15.20"));
            c1.setGuardianName("Rajesh Sharma");
            c1.setContactNumber("9823012345");
            c1.setImageUrl("https://images.unsplash.com/photo-1543332164-6e82f355badc?auto=format&fit=crop&w=300&q=80");
            c1 = childRepository.save(c1);

            NutritionAssessment na1 = new NutritionAssessment();
            na1.setChild(c1);
            na1.setHeight(c1.getHeight());
            na1.setWeight(c1.getWeight());
            na1.setMuac(c1.getMuac());
            na1.setAssessmentDate(LocalDateTime.now().minusDays(5));
            assessmentService.saveAssessment(na1);

            // 2. At Risk Child
            Child c2 = new Child();
            c2.setName("Anaya Patil (Demo)");
            c2.setAge(3);
            c2.setGender("Female");
            c2.setHeight(new BigDecimal("92.00"));
            c2.setWeight(new BigDecimal("11.80"));
            c2.setMuac(new BigDecimal("12.90"));
            c2.setGuardianName("Sunita Patil");
            c2.setContactNumber("9890123456");
            c2.setImageUrl("https://images.unsplash.com/photo-1595454223600-91fbdd7767ec?auto=format&fit=crop&w=300&q=80");
            c2 = childRepository.save(c2);

            NutritionAssessment na2 = new NutritionAssessment();
            na2.setChild(c2);
            na2.setHeight(c2.getHeight());
            na2.setWeight(c2.getWeight());
            na2.setMuac(c2.getMuac());
            na2.setAssessmentDate(LocalDateTime.now().minusDays(3));
            assessmentService.saveAssessment(na2);

            // 3. Moderate Risk Child
            Child c3 = new Child();
            c3.setName("Vihaan Deshmukh (Demo)");
            c3.setAge(2);
            c3.setGender("Male");
            c3.setHeight(new BigDecimal("84.00"));
            c3.setWeight(new BigDecimal("9.20"));
            c3.setMuac(new BigDecimal("12.00"));
            c3.setGuardianName("Manoj Deshmukh");
            c3.setContactNumber("9765432109");
            c3.setImageUrl("https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=300&q=80");
            c3 = childRepository.save(c3);

            NutritionAssessment na3 = new NutritionAssessment();
            na3.setChild(c3);
            na3.setHeight(c3.getHeight());
            na3.setWeight(c3.getWeight());
            na3.setMuac(c3.getMuac());
            na3.setAssessmentDate(LocalDateTime.now().minusDays(2));
            assessmentService.saveAssessment(na3);

            // 4. Severe Risk Child
            Child c4 = new Child();
            c4.setName("Priyanshi Verma (Demo)");
            c4.setAge(1);
            c4.setGender("Female");
            c4.setHeight(new BigDecimal("72.00"));
            c4.setWeight(new BigDecimal("6.50"));
            c4.setMuac(new BigDecimal("11.10"));
            c4.setGuardianName("Pooja Verma");
            c4.setContactNumber("9811223344");
            c4.setImageUrl("https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=300&q=80");
            c4 = childRepository.save(c4);

            NutritionAssessment na4 = new NutritionAssessment();
            na4.setChild(c4);
            na4.setHeight(c4.getHeight());
            na4.setWeight(c4.getWeight());
            na4.setMuac(c4.getMuac());
            na4.setAssessmentDate(LocalDateTime.now().minusDays(1));
            assessmentService.saveAssessment(na4);

            // 5. Older Child - Normal
            Child c5 = new Child();
            c5.setName("Kabir Mehta (Demo)");
            c5.setAge(6);
            c5.setGender("Male");
            c5.setHeight(new BigDecimal("116.00"));
            c5.setWeight(new BigDecimal("21.50"));
            c5.setMuac(new BigDecimal("16.80"));
            c5.setGuardianName("Sanjay Mehta");
            c5.setContactNumber("9833445566");
            c5.setImageUrl("https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?auto=format&fit=crop&w=300&q=80");
            c5 = childRepository.save(c5);

            NutritionAssessment na5 = new NutritionAssessment();
            na5.setChild(c5);
            na5.setHeight(c5.getHeight());
            na5.setWeight(c5.getWeight());
            na5.setMuac(c5.getMuac());
            na5.setAssessmentDate(LocalDateTime.now());
            assessmentService.saveAssessment(na5);

            System.out.println(">>> Demo data seeded successfully with 5 categorized child profiles!");
        }
    }
}
