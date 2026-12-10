package com.childnutri.childnutri2.repository;

import com.childnutri.childnutri2.entity.Child;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChildRepository extends JpaRepository<Child, Integer> {
    List<Child> findByNameContainingIgnoreCase(String name);
    List<Child> findAllByOrderByIdDesc();
}