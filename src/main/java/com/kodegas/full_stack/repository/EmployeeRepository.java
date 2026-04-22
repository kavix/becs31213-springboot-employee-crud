package com.kodegas.full_stack.repository;

import com.kodegas.full_stack.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee,Long> {
    //crud
}
